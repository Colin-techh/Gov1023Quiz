
import "./Quiz.css";
import Passage from "../../atoms/Passage";
import ButtonBar from "../../molecules/ButtonBar";
import { useState, useEffect} from "react";
import Head from "../../atoms/Head";
import { supabase } from "../../../lib/supabaseClient";

// Repeated entries intentionally give Voltaire and Hume two shares of the
// featured-author pool.
const FEATURED_AUTHOR_SLOTS = [
    "Cornford",
    "Coke",
    "Hobbes",
    "Leibniz",
    "Voltaire",
    "Voltaire",
    "Hume",
    "Hume",
    "Wollstonecraft",
    "Burke",
    "DeMaistre",
    "Hagel",
];

const FEATURED_TEXT_SHARE = 0.10;

function getRandomObjectFrom(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function normalizedAuthorName(name) {
    return name
        .toLowerCase()
        .replace(/wollstonecraft/g, "wolstonecraft")
        .replace(/hegel/g, "hagel")
        .replace(/[^a-z0-9]/g, "");
}

function authorMatchesSlot(author, slot) {
    return normalizedAuthorName(author).includes(normalizedAuthorName(slot));
}

function pickQuizAuthor(authors) {
    const featuredAuthors = FEATURED_AUTHOR_SLOTS.map(slot =>
        authors.find(({ author }) => authorMatchesSlot(author, slot))
    );

    // Keep the configured probability reliable instead of silently assigning a
    // share to an author that is absent from the database.
    if (featuredAuthors.some(author => !author)) {
        console.warn("Unable to find every featured author; using the default author distribution.");
        return getRandomObjectFrom(authors);
    }

    const featuredAuthorNames = new Set(featuredAuthors.map(({ author }) => author));
    const otherAuthors = authors.filter(({ author }) => !featuredAuthorNames.has(author));

    if (otherAuthors.length === 0) {
        return getRandomObjectFrom(featuredAuthors);
    }

    return Math.random() < FEATURED_TEXT_SHARE
        ? getRandomObjectFrom(featuredAuthors)
        : getRandomObjectFrom(otherAuthors);
}
async function pickRandomTextFromAuthor(author) {
    const {data, error} = await supabase
        .from('texts')
        .select()
        .eq('author',author)
    if(error) {
        console.log(error);
        return;
    }
    if (!data?.length) {
        return;
    }

    const randomIndex = Math.floor(Math.random() * data.length);
    return data[randomIndex].textName;
}
async function getAuthorList() {
    const {data, error} = await supabase
        .from('authors')
        // Pass an empty path to list files at the root of the `texts` bucket.
        // Use a real folder name here only when the files are stored under it.
        .select('author'); 
    
    if(error) {
        console.log(error);
        return;
    }
    
    return data;
}

function Quiz() {
    
    const [fileName, setFileName] = useState("");
    const [guess, setGuess] = useState("");
    const [list, setList] = useState("");
    const [authorPlain, setAuthorPlain] = useState('');
    useEffect(() => {
        
        getAuthorList().then(response => {
            setList(response);
            return pickQuizAuthor(response);
        })
        .then((authorName) => {
            setAuthorPlain(authorName.author);
            return pickRandomTextFromAuthor(authorName.author);
        })
        .then(textName => {
            setFileName(textName);
        })
        .catch(err => {console.log(err);});
    }, []);
    
    const clicksSubmit =  () => {
        if(authorPlain == guess) {
            alert("Correct! Answer was " + authorPlain);
        } else {
            alert("Incorrect, answer was " + authorPlain);
        }
    }

    const nextPassage = () => {
        const selectedAuthor = pickQuizAuthor(list);
        setAuthorPlain(selectedAuthor.author);
        pickRandomTextFromAuthor(selectedAuthor.author)
        .then(textName => {
            setFileName(textName);
        });
    }
    const alertSource = async () => {
        const {data, error} = await supabase
            .from('texts')
            .select()
            .eq('textName',fileName)
            .single();
        if(error) {
            console.log(error);
            return;
        }

        alert(data.source);
    }
    return(
        <div>
            <Head></Head>
            <Passage fileName={fileName}/>
            <ButtonBar onGuess={clicksSubmit} onChange={setGuess} list = {list} nextPassage={nextPassage} source = {alertSource}/>

        </div>
    )
}
export default Quiz;
