const express = require('express');
const supabase = require('../config/supabaseClient');
const router = express.Router();
const rateLimiter = require('../middlewares/rateLimiter');

router.post('/vehicles', rateLimiter, async (req, res) => {
    const { name,registration_number,allowed_passengers,rate_per_k,owner_id } = req.body;

    const {data:owner} = await supabase
        .from('users')
        .select('role')
        .eq('id', owner_id)
        .single();
    if (!owner || owner.role !== 'owner') {
        return res.status(403).json({ error: 'Only owners can create vehicles' });
    }
    const { data, error } = await supabase
        .from('vehicles')
        .insert([{ name,registration_number,allowed_passengers,rate_per_k,owner_id }]);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Vehicle created successfully', vehicle: data[0] });
});

router.put('/vehicles/:id', async (req, res) => {
    const {driver_id, ...updateData} = req.body;

    const{data:driver}=await supabase
        .from('users')
        .select('role')
        .eq('id', driver_id)
        .single();
    if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ error: 'Invalid driver' });
    }
    const { data, error } = await supabase
        .from('vehicles')
        .update(driver_id)
        .eq('id', req.params.id);

    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Vehicle updated successfully', vehicle: data[0] });
});

router.patch('/vehicles/:id/assign-driver', async (req, res) => {
    const { driver_id } = req.body;
    const { vehicle_id } = req.params;
    const { data: driver,error:driverError } = await supabase
        .from('users')
        .select('role')
        .eq('id', driver_id)
        .single();
    if (driverError || !driver || driver.role !== 'driver') {
        return res.status(400).json({ error: 'Invalid driver' });
    }

    const { data, error } = await supabase
        .from('vehicles')
        .update({ driver_id })
        .eq('id', vehicle_id);

    if (error) {
        return res.status(400).json({ error: error.message });
    }
    res.json({ message: 'Driver assigned successfully', vehicle: data[0] });
});

router.get('/vehicles/owner/:owner_id', async (req, res) => {
    const { vehicle_id } = req.params;
    const { data, error } = await supabase

        .from('vehicles')
        .select('*')
        .eq('owner_id', vehicle_id);
    if (error) {
        return res.status(404).json({ error:"Vehicle not found" });
    }
    res.json({ vehicles: data });
});



module.exports = router;

