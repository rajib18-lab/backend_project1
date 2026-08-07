const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');

app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(express.static(path.join(__dirname, 'public')));

const filesDir = path.join(__dirname, 'files');

if (!fs.existsSync(filesDir)) {
    fs.mkdirSync(filesDir, { recursive: true });
}

app.get('/', function(req, res) {
    fs.readdir(filesDir, function(err, files) {
        if (err) {
            console.error(err);
            return res.status(500).send('Unable to read tasks');
        }
        res.render('index', { files: files });
    });
});

app.post(['/','/create'], function(req, res) {
    const title = req.body.title?.trim();

    if (!title) {
        return res.redirect('/');
    }

    const fileName = `${title.split(/\s+/).join('')}.txt`;

    fs.writeFile(path.join(filesDir, fileName), req.body.details || '', function(err) {
        if (err) {
            console.error(err);
            return res.status(500).send('Unable to save task');
        }
        res.redirect('/');
    });
});

app.listen(3000, () => {
    console.log('server is running on port 3000');
});