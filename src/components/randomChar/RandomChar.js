import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../spinner/Spinner';
import ErrorMessage from '../errorMessage/ErrorMessage';
import useSuperHeroService, { PLACEHOLDER_IMAGE } from '../../services/SuperHeroService';

import './randomChar.scss';
import mjolnir from '../../resources/img/mjolnir.png';

const RandomChar = () => {

    const [char, setChar] = useState(null);
    const controllerRef = useRef(null);

    const {loading, error, getRandomCharacter} = useSuperHeroService();

    const updateChar = useCallback(() => {
        // A new roll cancels the previous one, so a slow response can't overwrite a newer hero
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;

        getRandomCharacter({signal: controller.signal})
            .then(setChar)
            .catch(() => {});
    }, [getRandomCharacter]);

    useEffect(() => {
        updateChar();
        return () => controllerRef.current?.abort();
    }, [updateChar]);

    const errorMessage = error ? <ErrorMessage/> : null;
    const spinner = loading ? <Spinner/> : null;
    const content = !(loading || error || !char) ? <View char={char}/> : null;

    return (
        <div className="randomchar">
            {errorMessage}
            {spinner}
            {content}
            <div className="randomchar__static">
                <p className="randomchar__title">
                    Random character for today!<br/>
                    Do you want to get to know them better?
                </p>
                <p className="randomchar__title">
                    Or choose another one
                </p>
                <button onClick={updateChar} className="button button__main">
                    <div className="inner">try it</div>
                </button>
                <img src={mjolnir} alt="" className="randomchar__decoration"/>
            </div>
        </div>
    )
}

const View = ({char}) => {
    const {id, name, description, thumbnail, wiki} = char;
    const imgStyle = thumbnail === PLACEHOLDER_IMAGE ? {'objectFit' : 'contain'} : {'objectFit' : 'cover'};

    return (
        <div className="randomchar__block">
            <img src={thumbnail} alt={name} className='randomchar__img' style={imgStyle}/>
            <div className="randomchar__info">
                <p className="randomchar__name">{name}</p>
                <p className="randomchar__descr">
                    {description}
                </p>
                <div className="randomchar__btns">
                    <Link to={`/characters/${id}`} className="button button__main">
                        <div className="inner">details</div>
                    </Link>
                    <a href={wiki} target="_blank" rel="noopener noreferrer" className="button button__secondary">
                        <div className="inner">Wiki</div>
                    </a>
                </div>
            </div>
        </div>
    )
}

export default RandomChar;
