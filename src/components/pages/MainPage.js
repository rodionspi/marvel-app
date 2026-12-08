import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import RandomChar from "../randomChar/RandomChar";
import CharList from "../charList/CharList";
import CharInfo from "../charInfo/CharInfo";
import ErrorBoundary from "../errorBoundary/ErrorBoundary";
import CharSearch from "../charSearch/CharSearch";

import decoration from '../../resources/img/vision.png';

// Keep in sync with $bp-sidebar in style/variables.scss: narrower screens hide the side panel,
// so picking a character opens its page instead.
const SIDE_PANEL_MEDIA_QUERY = '(min-width: 900px)';

const isSidePanelVisible = () => (
    typeof window.matchMedia !== 'function' || window.matchMedia(SIDE_PANEL_MEDIA_QUERY).matches
);

const MainPage = () => {
    const [selectedChar, setSelectedChar] = useState(null);
    const navigate = useNavigate();

    const onCharSelected = useCallback((id) => {
        if (isSidePanelVisible()) {
            setSelectedChar(id);
        } else {
            navigate(`/characters/${id}`);
        }
    }, [navigate]);

    return (
        <>
            <Helmet>
                <meta
                    name="description"
                    content="Browse comic-book heroes and villains: powerstats, biographies and search by name"/>
                <title>SuperHero information portal</title>
            </Helmet>
            <ErrorBoundary>
                <RandomChar/>
            </ErrorBoundary>
            <div className="char__content">
                <ErrorBoundary>
                    <CharList onCharSelected={onCharSelected} selectedCharId={selectedChar}/>
                </ErrorBoundary>
                <div className="char__sidebar">
                    <ErrorBoundary>
                        <CharInfo charId={selectedChar}/>
                    </ErrorBoundary>
                    <ErrorBoundary>
                        <CharSearch/>
                    </ErrorBoundary>
                </div>
            </div>
            <img className="bg-decoration" src={decoration} alt=""/>
        </>
    )
}

export default MainPage;
