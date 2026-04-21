const express = require('express');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const WEAK_SECRET = "password123"; 
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    const token = req.cookies.auth_token;

    if (!token) {
        return res.send(`
            <h1>Security Training: JWT Lab</h1>
            <p>Login to access the dashboard.</p>
            <form method="POST" action="/login">
                <input name="user" placeholder="Username" required><br>
                <input name="pass" type="password" placeholder="Password" required><br>
                <button type="submit">Login</button>
            </form>
        `);
    }

    try {
        const decoded = jwt.verify(token, WEAK_SECRET);
        if (decoded.role === 'admin') {
            res.send(`
                <h1>ACCESS GRANTED</h1>
                <p>Welcome Admin. The Flag is: <b>FLAG{JWT_KING_OF_KALI}</b></p>
                <a href="/logout">Logout</a>
            `);
        } else {
            // Note: The JWT is no longer displayed here. 
            // Students must find it in their browser cookies.
            res.send(`
                <h1>User Dashboard</h1>
                <p>Welcome, ${decoded.username}. Your role is: <b>${decoded.role}</b></p>
                <p style="color: red;"><i>Access Denied: Only users with the 'admin' role can see the flag.</i></p>
                <p>Hint: Look where the browser stores session data.</p>
                <a href="/logout">Logout</a>
            `);
        }
    } catch (err) {
        res.status(401).send("Invalid Signature detected!");
    }
});

app.post('/login', (req, res) => {
    const { user, pass } = req.body;
    if (user === 'guest' && pass === 'guest123') {
        const token = jwt.sign({ username: 'guest', role: 'user' }, WEAK_SECRET, { algorithm: 'HS256' });
        res.cookie('auth_token', token);
        res.redirect('/');
    } else {
        res.send("Invalid credentials. Try guest/guest123");
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie('auth_token');
    res.redirect('/');
});

app.listen(PORT, () => console.log(`Lab active on port ${PORT}`));