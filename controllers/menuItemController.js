// TODO: write the controller functions. See Part 5, endpoints 6-10.
import { menuItem } from '../models/MenuItem.js';

// ---------- MenuItem ----------

const findMenuItem = (req, restaurant) =>
    isValidID(req.params.menuItemID)
        ? menuItemModel.findOne({ _id: req.params.menuItemID, restaurantID: restaurant._id})
        : null

export const getMenuItems = async (req, res) => {
    const restaurant = await requireRestaurant(req, res)
    if (!restaurant) return
    res.status(200).json(await menuItemModel.find({ restaurantID: restaurant._id}).sort({ _id: 1 }))
}

export const getMenuItemByID = async (req, res) => {
    const restaurant = await requireRestaurant(req, res)
    if (!restaurant) return

    const menuItem = await findMenuItem(req, restaurant)
    if (!menuItem) return res.status(404).json({ error: 'Menu item not found' })
    res.status(200).json(menuItem)
}

export const createMenuItem = async (req, res) => {
    const restaurant = await requireRestaurant(req, res)
    if (!restaurant) return

    const { name, description, price, isAvailable } = req.body ?? {}
    if (!name || !price) {
        return res.status(400).json({error: 'Name and price are required'})
    }

    const menuItem = await menuItemModel.create({ restaurantID: restaurant._id, name, description, price, isAvailable })
    res.status(201).json(menuItem)
}

export const updateMenuItem = async (req, res) => {
    const restaurant = await requireRestaurant(req, res)
    if (!restaurant) return

    const menuItem = await findMenuItem(req, restaurant)
    if (!menuItem) return res.status(404).json({ error: 'Menut item not found'})

    const { name, description, price, isAvailable } = req.body ?? {}

    if (name !== undefined) menuItem.name = name
    if (description !== undefined) menuItem.description = description
    if (price !== undefined) menuItem.price = price
    if (isAvailable !== undefined) menuItem.isAvailable = isAvailable
    
    await menuItem.save()
    res.status(200).json(menuItem)
}