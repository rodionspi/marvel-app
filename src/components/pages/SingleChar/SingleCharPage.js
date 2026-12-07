import { Link, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import Spinner from '../../spinner/Spinner';
import ErrorMessage from '../../errorMessage/ErrorMessage';
import useSuperHeroService from '../../../services/SuperHeroService';
import AppBanner from '../../appBanner/AppBanner';
import PowerStats from '../../powerStats/PowerStats';
import Page404 from '../404';
import './singleCharPage.scss';

const SingleCharPage = () => {
    const {charId} = useParams();
    // undefined while loading, null when no character has this id
    const [char, setChar] = useState(undefined);
    const {loading, error, getCharacter, clearError} = useSuperHeroService();

    useEffect(() => {
        const controller = new AbortController();

        clearError();
        setChar(undefined);
        getCharacter(charId, {signal: controller.signal})
            .then(setChar)
            .catch(() => {});

        return () => controller.abort();
    }, [charId, clearError, getCharacter]);

    let content;

    if (error) {
        content = <ErrorMessage/>;
    } else if (loading || char === undefined) {
        content = <Spinner/>;
    } else if (char === null) {
        content = <Page404 message="This character doesn't exist"/>;
    } else {
        content = <View char={char}/>;
    }

    return (
        <>
            <AppBanner/>
            {content}
        </>
    )
}

const View = ({char}) => {
    const {name, fullDescription, thumbnail, details, powerstats} = char;

    return (
        <div className="single-char">
            <Helmet>
                <meta
                    name="description"
                    content={`Powerstats and biography of ${name}`}/>
                <title>{`${name} | SuperHero information portal`}</title>
            </Helmet>
            <img src={thumbnail} alt={name} className="single-char__img"/>
            <div className="single-char__info">
                <h2 className="single-char__name">{name}</h2>
                <p className="single-char__descr">{fullDescription}</p>
                {details.length > 0 ? (
                    <ul className="single-char__details">
                        {details.map(item => (
                            <li key={item.name} className="single-char__detail">
                                <b>{item.name}:</b> {item.value}
                            </li>
                        ))}
                    </ul>
                ) : null}
                {powerstats.length > 0 ? (
                    <>
                        <h3 className="single-char__subtitle">Powerstats</h3>
                        <PowerStats stats={powerstats}/>
                    </>
                ) : null}
            </div>
            <Link to="/" className="single-char__back">Back to all</Link>
        </div>
    )
}

export default SingleCharPage;
