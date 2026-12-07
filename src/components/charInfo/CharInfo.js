import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

import useSuperHeroService, { PLACEHOLDER_IMAGE } from '../../services/SuperHeroService';
import Spinner from '../spinner/Spinner';
import ErrorMessage from '../errorMessage/ErrorMessage';
import Skeleton from '../skeleton/Skeleton';
import PowerStats from '../powerStats/PowerStats';

import './charInfo.scss';

// Already part of the description above the list, so the panel doesn't repeat them
const DESCRIBED_DETAILS = ['Full name', 'First appearance', 'Publisher'];
const MAX_DETAILS = 5;

const CharInfo = (props) => {

    const [char, setChar] = useState(null);
    const {charId} = props;

    const {loading, error, getCharacter} = useSuperHeroService();

    useEffect(() => {
        if (!charId) {
            return;
        }

        // Clicking through the list quickly must not let an older response win
        const controller = new AbortController();

        getCharacter(charId, {signal: controller.signal})
            .then(setChar)
            .catch(() => {});

        return () => controller.abort();
    }, [charId, getCharacter]);

    const skeleton = char || loading || error ? null : <Skeleton/>;
    const errorMessage = error ? <ErrorMessage/> : null;
    const spinner = loading ? <Spinner/> : null;
    const content = !(loading || error || !char) ? <View char={char}/> : null;

    return (
        <div className="char__info">
            {skeleton}
            {errorMessage}
            {spinner}
            {content}
        </div>
    )
}

const View = ({char}) => {
    const {id, name, description, thumbnail, wiki, details, powerstats} = char;
    const shownDetails = details
        .filter(item => !DESCRIBED_DETAILS.includes(item.name))
        .slice(0, MAX_DETAILS);

    let imgStyle = {'objectFit' : 'cover'};
    if (thumbnail === PLACEHOLDER_IMAGE) {
        imgStyle = {'objectFit' : 'contain'};
    }

    return (
        <>
            <div className="char__basics">
                <img src={thumbnail} alt={name} style={imgStyle}/>
                <div>
                    <div className="char__info-name">{name}</div>
                    <div className="char__btns">
                        <Link to={`/characters/${id}`} className="button button__main">
                            <div className="inner">details</div>
                        </Link>
                        <a href={wiki} target="_blank" rel="noopener noreferrer" className="button button__secondary">
                            <div className="inner">Wiki</div>
                        </a>
                    </div>
                </div>
            </div>
            <div className="char__descr">
                {description}
            </div>
            {powerstats.length > 0 ? (
                <>
                    <div className="char__details">Powerstats:</div>
                    <div className="char__powerstats">
                        <PowerStats stats={powerstats} compact/>
                    </div>
                </>
            ) : null}
            <div className="char__details">Details:</div>
            {shownDetails.length > 0 ? (
                <ul className="char__details-list">
                    {shownDetails.map(item => (
                        <li key={item.name} className="char__details-item">
                            <b>{item.name}:</b> {item.value}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="char__descr">There is no additional information for this character</p>
            )}
        </>
    )
}

CharInfo.propTypes = {
    charId: PropTypes.number
}

export default CharInfo;
