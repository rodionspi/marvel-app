import PropTypes from 'prop-types';

import './powerStats.scss';

const clampPercent = (value) => Math.min(Math.max(value, 0), 100);

const PowerStats = ({stats, compact = false}) => {
    if (!stats.length) {
        return null;
    }

    return (
        <ul className={compact ? 'power-stats power-stats_compact' : 'power-stats'}>
            {stats.map(({name, value}) => (
                <li key={name} className="power-stats__item">
                    <span className="power-stats__name">{name}</span>
                    <span className="power-stats__value">{value}</span>
                    <span className="power-stats__bar" aria-hidden="true">
                        <span className="power-stats__fill" style={{width: `${clampPercent(value)}%`}}/>
                    </span>
                </li>
            ))}
        </ul>
    )
}

PowerStats.propTypes = {
    stats: PropTypes.arrayOf(PropTypes.shape({
        name: PropTypes.string.isRequired,
        value: PropTypes.number.isRequired,
    })).isRequired,
    compact: PropTypes.bool,
}

export default PowerStats;
