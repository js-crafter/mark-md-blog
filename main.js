import path from 'path';
import { readFile, readdir, stat } from 'fs/promises';
import express from 'express';
import { marked } from 'marked';

const port = 4000;
const pathMd = 'markdown/';
const app = express();

async function getCreatedAt(path) {
    return new Date((await stat(path)).birthtime).toLocaleString();
}

async function getDataPost(pathMdFile, maxLength) {
    const name = path.parse(pathMdFile).name;
    const [ mdContent, createdAt ] = await Promise.all([
        readFile(pathMdFile, 'utf8'),
        getCreatedAt(pathMdFile),
    ]);
    const content = await marked.parse(maxLength ? mdContent.slice(0, maxLength) : mdContent, { async: true });

    return ({
        name,
        content,
        createdAt,
    });
}

function sortedByDate(a, b) {
    return new Date(a.createdAt) - new Date(b.createdAt);
}

app.set('view engine', 'ejs');
app.use(express.static('static'));

app.get('/', async (req, res) => {
    const articles = [];
    const files = await readdir(pathMd);

    for (const file of files) {
        const pathMdFile = pathMd + file;
        const article = await getDataPost(pathMdFile, 200);

        articles.push(article);
    }

    articles.sort(sortedByDate);

    res.render('index', { articles });
});

app.get('/:name', async (req, res) => {
    const name = req.params.name;
    const pathMdFile = pathMd + name + '.md';
    const article = await getDataPost(pathMdFile);
    
    res.render('article', article);
});

app.listen(port, () => {
    console.log(`App started in port ${port}`);
});