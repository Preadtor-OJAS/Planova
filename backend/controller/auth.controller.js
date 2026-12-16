import User from "../models/user.model.js"
import Upload from "../models/upload.model.js"
import { buildUploadFilename } from "../utils/multer.js"
import bcryptjs from "bcryptjs"
import { errorHandler } from "../utils/error.js"
import jwt from "jsonwebtoken"
import { emitUsersUpdated } from "../socket.js"

export const signup = async (req, res, next) => {
  const { name, email, password, profileImageUrl, adminJoinCode } = req.body

  if (
    !name ||
    !email ||
    !password ||
    name === "" ||
    email === "" ||
    password === ""
  ) {
    return next(errorHandler(400, "All fields are required"))
  }

  //   Check if user already exists
  const isAlreadyExist = await User.findOne({ email })

  if (isAlreadyExist) {
    return next(errorHandler(400, "User already exists"))
  }

  //   check user role
  let role = "user"

  if (adminJoinCode && adminJoinCode === process.env.ADMIN_JOIN_CODE) {
    role = "admin"
  }

  const hashedPassword = bcryptjs.hashSync(password, 10)

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    profileImageUrl: profileImageUrl || undefined,
    role,
  })

  try {
    await newUser.save()
    emitUsersUpdated({ type: "user_created" })

    res.json("Signup successful")
  } catch (error) {
    next(error.message)
  }
}

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password || email === "" || password === "") {
      return next(errorHandler(400, "All fields are required"))
    }

    const validUser = await User.findOne({ email })

    if (!validUser) {
      return next(errorHandler(404, "User not found!"))
    }

    // compare password
    const validPassword = bcryptjs.compareSync(password, validUser.password)

    if (!validPassword) {
      return next(errorHandler(400, "Wrong Credentials"))
    }

    const token = jwt.sign(
      { id: validUser._id, role: validUser.role },
      process.env.JWT_SECRET
    )

    const isProd = process.env.NODE_ENV === "production"
    const { password: pass, ...rest } = validUser._doc
    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
      })
      .json({ ...rest, token })
  } catch (error) {
    next(error)
  }
}

export const userProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    const { password: pass, ...rest } = user._doc

    res.status(200).json(rest)
  } catch (error) {
    next(error)
  }
}

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    user.name = req.body.name || user.name
    user.email = req.body.email || user.email

    if (req.body.password) {
      user.password = bcryptjs.hashSync(req.body.password, 10)
    }

    const updatedUser = await user.save()
    emitUsersUpdated({ type: "user_updated", userId: updatedUser._id })

    const { password: pass, ...rest } = user._doc

    res.status(200).json(rest)
  } catch (error) {
    next(error)
  }
}

export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(errorHandler(400, "No file uploaded"))
    }

    const filename = buildUploadFilename(req.file.originalname)
    await Upload.create({
      filename,
      originalName: req.file.originalname,
      contentType: req.file.mimetype || "image/png",
      size: req.file.size,
      data: req.file.buffer,
      uploadedBy: req.user?.id || null,
    })

    const protocol =
      req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || req.protocol
    const imageUrl = `${protocol}://${req.get("host")}/uploads/${filename}`

    res.status(200).json({ imageUrl })
  } catch (error) {
    next(error)
  }
}

export const signout = async (req, res, next) => {
  try {
    res
      .clearCookie("access_token")
      .status(200)
      .json("User has been loggedout successfully!")
  } catch (error) {
    next(error)
  }
}
