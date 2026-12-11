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

app.set('view engine', 'ejs');
app.use(express.static('static'));

app.get('/', async (req, res) => {
    const articles = [];
    const files = await readdir(pathMd);

    for (const file of files) {
        const pathMdFile = pathMd + file;
        const mdFile = await readFile(pathMdFile, 'utf8');
        const link = path.parse(file).name;
        const content = marked.parse(mdFile);
        const createdAt = await getCreatedAt(pathMdFile);

        articles.push({
            content,
            link,
            createdAt,
        });
    }

    res.render('index', { articles });
});

app.get('/:name', async (req, res) => {
    const name = req.params.name;
    const pathMdFile = pathMd + name + '.md';
    const mdFile = await readFile(pathMdFile, 'utf8');
    const content = marked.parse(mdFile);
    const createdAt = await getCreatedAt(pathMdFile);
    
    res.render('article', { content, name, createdAt });
});

app.listen(port, () => {
    console.log(`App started in port ${port}`);
});