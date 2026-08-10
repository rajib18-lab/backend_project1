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

app.get('/file/:filename', function(req, res) {
    const filePath = path.join(filesDir, req.params.filename);

    fs.readFile(filePath, 'utf-8', function(err, filedata) {
        if (err) {
            console.error(err);
            return res.status(404).send('Task not found');
        }

        res.render('show', { filename: req.params.filename, filedata: filedata });
    });
});

app.get('/edit/:filename', function(req, res) {
    const filePath = path.join(filesDir, req.params.filename);

    fs.readFile(filePath, 'utf-8', function(err, filedata) {
        if (err) {
            console.error(err);
            return res.status(404).send('Task not found');
        }

        res.render('edit', {
            filename: req.params.filename,
            filedata: filedata
        });
    });
});

app.post('/update/:filename', function(req, res) {
    const oldFileName = req.params.filename;
    const oldPath = path.join(filesDir, oldFileName);
    const title = req.body.title?.trim();

    if (!title) {
        return res.redirect('/');
    }

    const newFileName = `${title.split(/\s+/).join('')}.txt`;
    const newPath = path.join(filesDir, newFileName);
    const details = req.body.details || '';

    fs.writeFile(newPath, details, function(err) {
        if (err) {
            console.error(err);
            return res.status(500).send('Unable to update task');
        }

        if (oldFileName !== newFileName) {
            fs.unlink(oldPath, function(unlinkErr) {
                if (unlinkErr) {
                    console.error(unlinkErr);
                }
                res.redirect('/');
            });
        } else {
            res.redirect('/');
        }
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