require("./config/supabaseClient");
console.log("Supabase client initialized.");

require ("dotenv").config();
const express = require('express');

const authRoutes = require('./routes/auth.routes');
const vehicleRoutes = require('./routes/vehicle.routes');
const tripRoutes = require('./routes/trip.routes');


const app = express();
app.use(express.json());

const logger=require('./middlewares/logger');
app.use(logger);

const supabase = require('./config/supabaseClient');


app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api', vehicleRoutes);



app.listen(process.env.PORT || 3000, () => {
    console.log(`Server is running on port ${process.env.PORT || 3000}`);;
}
);
app.use((req,res)=>{
    res.status(404).json({error:"Route not found"});
})
