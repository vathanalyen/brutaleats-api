// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express'
import {
    // getAllRestaurants, getRestaurantByID, createRestaurant, updateRestaurant, deleteRestaurant,
    getAllRestaurants, getRestaurantByID, createRestaurant, updateRestaurant, deleteRestaurant,
} from '../controllers/restaurantController.js'

const restaurantRouter = express.Router()

// Restaurants: /api/restaurants
// Get list accept

restaurantRouter.get('/', getAllRestaurants)
restaurantRouter.get('/:id', getRestaurantByID)
restaurantRouter.post('/', createRestaurant)
restaurantRouter.put('/:id', updateRestaurant)
restaurantRouter.delete('/:id', deleteRestaurant)

export default restaurantRouter