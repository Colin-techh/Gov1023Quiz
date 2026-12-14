import './Dropdown.css';
import { useEffect, useMemo } from 'react';

function Dropdown({onChange, list}) {
    const authors = useMemo(() => {
        if (!list) return [];

        return [...new Set(list.map(({ author }) => author))]
            .sort((first, second) => first.localeCompare(second));
    }, [list]);

    useEffect(() => {
        if (authors.length) onChange(authors[0]);
    }, [authors, onChange]);

    return(
        <div className="dropdown-wrapper">
            <select id="nice-dropdown" className="nice-dropdown" onChange={e => onChange(e.target.value)}>
                {authors.map(name => (
                    <option value={name}key={name}>{name}</option>
                ))}
            </select>
        </div>
    );
}
export default Dropdown;
