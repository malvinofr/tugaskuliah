const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/authController');
const ItemController = require('../controllers/itemController');
const RentalController = require('../controllers/rentalController');

const { verifyToken, restrictTo } = require('../middlewares/authGuard');

router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);

router.get('/items', ItemController.getAllItems);
router.post('/items', verifyToken, restrictTo('pemilik'), ItemController.createItem);
router.post('/rentals', verifyToken, restrictTo('penyewa'), RentalController.rentItem);
router.get('/rentals/history', verifyToken, restrictTo('penyewa'), RentalController.getRentalHistory);

module.exports = router;
