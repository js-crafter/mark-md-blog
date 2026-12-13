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

async function getDataArticle(pathMdFile, maxLengthPreview = 0) {
    const name = path.parse(pathMdFile).name;
    const [ mdContent, createdAt ] = await Promise.all([
        readFile(pathMdFile, 'utf8'),
        getCreatedAt(pathMdFile),
    ]);
    const preview = await marked.parse(mdContent.slice(0, maxLengthPreview), { async: true });
    const content = await marked.parse(mdContent, { async: true });

    return ({
        name,
        preview,
        content,
        createdAt,
    });
}

function sortedArticleByDate(a, b) {
    return new Date(a.createdAt) - new Date(b.createdAt);
}

function searchArticle(article, query) {
    return article.content.toLowerCase().includes(query.toLowerCase());
}

function searchArticles(articles, query) {
    return articles.filter(article => searchArticle(article, query));
}

app.set('view engine', 'ejs');
app.use(express.static('static'));

app.get('/', async (req, res) => {
    const limit = 3;
    const page = parseInt(req.query?.page ?? 1, 10);
    const skip = (page - 1) * limit;
    const query = req.query?.query ?? '';
    const articles = [];
    const files = await readdir(pathMd);

    for (const file of files) {
        const pathMdFile = pathMd + file;
        const article = await getDataArticle(pathMdFile, 200);

        articles.push(article);
    }

    articles.sort(sortedArticleByDate);

    const searchedArticles = searchArticles(articles, query);

    const pages = Math.ceil(searchedArticles.length / limit);

    res.render('index', { articles: searchedArticles.slice(skip, skip + limit), page, pages, query });
});

app.get('/:name', async (req, res) => {
    const name = req.params.name;
    const pathMdFile = pathMd + name + '.md';
    let article = [];

    try {
        article = await getDataArticle(pathMdFile);

        res.render('article', article);
    } catch(error) {
        console.error(error);
        
        res.status(404).render('404');
    }
});

app.use((req, res) => {
    res.status(404).render('404');
});

app.listen(port, () => {
    console.log(`App started in port ${port}`);
});