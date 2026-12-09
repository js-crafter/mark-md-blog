import express from 'express';

const port = 4000;
const app = express();

app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('index', { articles: [ { content: 'test', link: '#' } ] });
});

app.get('/:name', (req, res) => {
    res.render('article', { content: 'test', name: 'name' });
});

app.listen(port, () => {
    console.log(`App started in port ${port}`);
});