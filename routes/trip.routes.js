const express = require('express');

const supabase = require('../config/supabaseClient');
const router = express.Router();

async function calculateFare(vehicle_id, distance_km) {
    const {data} = await supabase
        .from('users')
        .select("role")
        .eq('id', user_id)
        .single();

        return data && data.role === 'customer' ;
}
router.post('/trips/add', async (req, res) => {
    const { customer_id, vehicle_id, pickup_location, dropoff_location, distance_km,total_fare } = req.body;

    const{data:customer}=await supabase
        .from('users')
        .select('role')
        .eq('id', customer_id)
        .single();

        if (!customer || customer.role !== 'customer') {
        return res.status(403).json({ error: 'Only customers can create trips' });
    }
        const{data:vehicle, error:vehicleError}=await supabase
        .from('vehicles')
        .select('isAvailable, rate_per_km','allowed_passengers')
        .eq('id', vehicle_id)
        .single();

        if (vehicleError || !vehicle) {
        return res.status(404).json({ error: 'Vehicle not found' });
    }
    if (!vehicle.isAvailable) {
        return res.status(400).json({ error: 'Vehicle is not available' });
    }
    if(passengers > vehicle.allowed_passengers){
        return res.status(400).json({ error: 'Number of passengers exceeds allowed limit' });
    }

    
   if(!(await calculateFare(customer_id, distance_km))){
        return res.status(403).json({ error: 'Only customers can create trips' });
    }
    const fare = vehicle.rate_per_k * distance_km;
    const { data, error } = await supabase

        .from('trips')
        .insert([{ customer_id, vehicle_id, pickup_location, dropoff_location, distance_km,total_fare }]);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Trip created successfully', trip: data[0] });
});


router.get('/trips/:tripId', async (req, res) => {
    const { tripId } = req.params;
    const { data, error } = await supabase
        .from('trips')
        .select('fare')
        .eq('id', tripId)
        .single();
    if (error) {
        return res.status(404).json({ error: error.message });
    }
    res.json({ trip: data });
});


router.patch('/trips/update/:tripId', async (req, res) => {
    const { tripId } = req.params;
    const { customer_id,pickup_location,dropoff_location } = req.body;

    if(!(await calculateFare(customer_id))){
        return res.status(403).json({ error: 'Only customers can update trips' });
    }
    const { data, error } = await supabase
        .from('trips')
        .update({ pickup_location, dropoff_location })
        .eq('id', tripId);

    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Trip updated successfully', trip: data[0] });
});

router.delete('/trips/delete/:tripId', async (req, res) => {
    const { tripId } = req.params;
    const {customer_id } = req.body;

    if(!(await calculateFare(customer_id))){
        return res.status(403).json({ error: 'Only customers can delete trips' });
    }
    const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', tripId);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Trip deleted successfully' });
});

module.exports = router;
