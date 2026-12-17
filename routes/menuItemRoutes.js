// TODO: create the router. See Part 5, endpoints 6-10.
import express from 'express'
import {
    getAllMenuItems,
} from '../controllers/menuItemController.js'

const menuItemRouter = express.Router()

menuItemRouter.get('/', getAllMenuItems)

export default menuItemRouter