const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
const port = 8000;

app.use(cors());
app.use(express.json());

let conn = null;

const initDBConnection = async () => {
    conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'root',
        database: 'webdb',
        port: 8821 // Important
    });
};

app.get('/records', async (req, res) => {
    const results = await conn.query('SELECT * FROM records ORDER BY date ASC');
    res.json(results[0]);
});

app.post('/records', async (req, res) => {
    try {
        const record = req.body;

        const results = await conn.query(
            'INSERT INTO records SET ?',
            record
        );

        res.json({
            message: 'Record created',
            data: results[0]
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error creating record',
            error: error.message
        });
    }
});

app.delete('/records/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const results = await conn.query(
            'DELETE FROM records WHERE id = ?',
            [id]
        );

        res.json({
            message: 'Record deleted'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting record',
            error: error.message
        });
    }
});

app.listen(port, async () => {
    await initDBConnection();
    console.log(`Server running on port ${port}`);
});