import './appBanner.scss';
import avengers from '../../resources/img/Avengers.png';
import avengersLogo from '../../resources/img/Avengers_logo.png';

const AppBanner = () => {
    return (
        <div className='app_banner'>
            <img src={avengers} alt=''/>
            <div className="app_banner-text">
                Powerstats and biography<br/>
                from SuperHero API
            </div> 
            <img src={avengersLogo} alt=''/>
        </div>
    )
}

export default AppBanner;
