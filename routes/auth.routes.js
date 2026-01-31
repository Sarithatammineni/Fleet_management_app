const express = require('express');
const supabase = require('../config/supabaseClient');
const router = express.Router();

router.post("/signup", async (req, res) => {
    const {name, email, password,role} = req.body;

    if(!["customer","owner","driver"].includes(role)){
        return res.status(400).json({error: "Invalid role specified."});
    }

    const { data, error } = await supabase
        .from ('users')
        .insert([{ name, email, password, role }]);

    if (error) {
        return res.status(400).json({ error: error.message });

    }
    res.json({ message: "User registered successfully", user: data[0] });
});

module.exports = router;

        