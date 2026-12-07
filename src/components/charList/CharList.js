import { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

import useSuperHeroService, { PLACEHOLDER_IMAGE } from '../../services/SuperHeroService';
import ErrorMessage from '../errorMessage/ErrorMessage';
import Spinner from '../spinner/Spinner';

import './charList.scss';

const CharList = ({onCharSelected, selectedCharId}) => {

    const [charList, setCharList] = useState([]);
    const [newItemLoading, setNewItemLoading] = useState(false);
    const [offset, setOffset] = useState(1);
    const [charEnded, setCharEnded] = useState(false);
    const requestedOffsets = useRef(new Set());

    const {loading, error, getAllCharacters} = useSuperHeroService();

    const onRequest = useCallback((currentOffset, initial) => {
        if (requestedOffsets.current.has(currentOffset)) {
            return;
        }

        requestedOffsets.current.add(currentOffset);
        setNewItemLoading(!initial);
        getAllCharacters(currentOffset)
            .then(({characters, nextOffset, ended}) => {
                setCharList(charList => {
                    const loadedIds = new Set(charList.map(char => char.id));
                    const uniqueCharacters = characters.filter(char => !loadedIds.has(char.id));

                    return [...charList, ...uniqueCharacters];
                });
                setOffset(nextOffset);
                setCharEnded(ended);
            })
            .catch(() => {
                // Allow the same page to be requested again with the button
                requestedOffsets.current.delete(currentOffset);
            })
            .finally(() => setNewItemLoading(false));
    }, [getAllCharacters]);

    useEffect(() => {
        onRequest(1, true);
    }, [onRequest]);

    const items = charList.map(item => {
        const selected = item.id === selectedCharId;
        const imgStyle = item.thumbnail === PLACEHOLDER_IMAGE ? {'objectFit' : 'unset'} : {'objectFit' : 'cover'};

        return (
            <li
                tabIndex={0}
                className={selected ? 'char__item char__item_selected' : 'char__item'}
                key={item.id}
                onClick={() => onCharSelected(item.id)}
                onKeyDown={e => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault(); // Space would scroll the page otherwise
                        onCharSelected(item.id);
                    }
                }}>
                    <img src={item.thumbnail} alt={item.name} style={imgStyle} loading="lazy" width="200" height="200"/>
                    <div className="char__name">{item.name}</div>
            </li>
        )
    });

    const initialLoading = loading && !newItemLoading;
    const errorMessage = error ? <ErrorMessage/> : null;
    const empty = !loading && !error && charEnded && charList.length === 0;

    return (
        <div className="char__list">
            {charList.length === 0 ? errorMessage : null}
            {initialLoading ? <Spinner/> : null}
            {charList.length > 0 ? <ul className="char__grid">{items}</ul> : null}
            {empty ? <p className="char__empty">No characters were found</p> : null}
            {/* A failed "load more" is reported below the cards, where the user is looking */}
            {charList.length > 0 ? errorMessage : null}
            {charEnded || initialLoading ? null : (
                <button
                    className="button button__main button__long"
                    disabled={newItemLoading}
                    onClick={() => onRequest(offset)}>
                    <div className="inner">{newItemLoading ? 'loading...' : 'load more'}</div>
                </button>
            )}
        </div>
    )
}

CharList.propTypes = {
    onCharSelected: PropTypes.func.isRequired,
    selectedCharId: PropTypes.number,
}

export default CharList;
