import PropTypes from "prop-types";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import ErrorMessage from "../errorMessage/ErrorMessage";

import './notFound.scss';

const Page404 = ({message = "Page doesn't exist"}) => {
    return (
        <div className="not-found">
            <Helmet>
                <meta name="robots" content="noindex"/>
                <title>{`${message} | SuperHero information portal`}</title>
            </Helmet>
            <ErrorMessage/>
            <p className="not-found__text">{message}</p>
            <Link className="not-found__link" to="/">Back to main page</Link>
        </div>
    )
}

Page404.propTypes = {
    message: PropTypes.string,
}

export default Page404;
