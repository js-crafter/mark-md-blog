import path from 'path';
import { readFile, readdir } from 'fs/promises';
import express from 'express';
import { marked } from 'marked';

const port = 4000;
const pathMd = 'markdown/';
const app = express();

app.set('view engine', 'ejs');

app.get('/', async (req, res) => {
    const articles = [];
    const files = await readdir(pathMd);

    for (const file of files) {
        const mdFile = await readFile(pathMd + file, 'utf8');
        const link = path.parse(file).name;
        const content = marked.parse(mdFile);

        articles.push({
            content,
            link,
        });
    }

    res.render('index', { articles });
});

app.get('/:name', async (req, res) => {
    const name = req.params.name;
    const mdFile = await readFile(pathMd + name + '.md', 'utf8');
    const content = marked.parse(mdFile);
    
    res.render('article', { content, name });
});

app.listen(port, () => {
    console.log(`App started in port ${port}`);
});