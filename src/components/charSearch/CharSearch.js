import {useEffect, useRef, useState} from 'react';
import { Formik, Form, Field, ErrorMessage as FormikErrorMessage } from 'formik';
import * as Yup from 'yup';
import {Link} from 'react-router-dom';

import useSuperHeroService from '../../services/SuperHeroService';
import ErrorMessage from '../errorMessage/ErrorMessage';

import './charSearch.scss';

const MAX_OTHER_MATCHES = 5;

const validationSchema = Yup.object({
    charName: Yup.string().trim().required('This field is required')
});

const CharSearch = () => {
    // { characters, total } of the last search, best match first
    const [result, setResult] = useState(null);
    const controllerRef = useRef(null);
    const {loading, error, getCharacterByName} = useSuperHeroService();

    useEffect(() => () => controllerRef.current?.abort(), []);

    const updateChar = (name) => {
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        setResult(null);

        getCharacterByName(name, {signal: controller.signal})
            .then(setResult)
            .catch(() => {});
    }

    const errorMessage = error ? <div className="char__search-critical-error"><ErrorMessage /></div> : null;

    return (
        <div className="char__search-form">
            <Formik
                initialValues = {{
                    charName: ''
                }}
                validationSchema = {validationSchema}
                onSubmit = { ({charName}) => {
                    updateChar(charName);
                }}
            >
                <Form>
                    <label className="char__search-label" htmlFor="charName">Or find a character by name:</label>
                    <div className="char__search-wrapper">
                        <Field
                            id="charName"
                            name='charName'
                            type='text'
                            placeholder="Enter name"/>
                        <button
                            type='submit'
                            className="button button__main"
                            disabled={loading}>
                            <div className="inner">find</div>
                        </button>
                    </div>
                    <FormikErrorMessage component="div" className="char__search-error" name="charName" />
                </Form>
            </Formik>
            {result ? <SearchResults {...result}/> : null}
            {errorMessage}
        </div>
    )
}

const SearchResults = ({characters, total}) => {
    if (!characters.length) {
        return (
            <div className="char__search-error">
                The character was not found. Check the name and try again
            </div>
        );
    }

    const [best, ...rest] = characters;
    const others = rest.slice(0, MAX_OTHER_MATCHES);
    const hiddenCount = total - 1 - others.length;

    return (
        <>
            <div className="char__search-wrapper">
                <div className="char__search-success">There is! Visit {best.name} page?</div>
                <Link to={`/characters/${best.id}`} className="button button__secondary">
                    <div className="inner">To page</div>
                </Link>
            </div>
            {others.length > 0 ? (
                <div className="char__search-more">
                    <div className="char__search-more-title">Other matches:</div>
                    <ul className="char__search-more-list">
                        {others.map(char => (
                            <li key={char.id}>
                                <Link to={`/characters/${char.id}`} className="char__search-more-link">{char.name}</Link>
                            </li>
                        ))}
                    </ul>
                    {hiddenCount > 0 ? (
                        <div className="char__search-more-hint">
                            …and {hiddenCount} more. Type more of the name to narrow it down.
                        </div>
                    ) : null}
                </div>
            ) : null}
        </>
    );
}

export default CharSearch;
