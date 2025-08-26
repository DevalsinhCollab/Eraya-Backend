const Doctor = require("../models/doctor");
const PatientFormSchema = require("../models/patientform");
const { uploadFileToS3 } = require("../utils/S3");

// exports.addDoctor = async (req, res) => {
//   try {
//     const { email } = req.body;

//     const existingDoctor = await Doctor.findOne({ email: email });

//     if (existingDoctor) {
//       return res.status(400).json({
//         success: false,
//         message: "Doctor with this email already exists",
//       });
//     }

//     const doctorData = await Doctor.create(req.body);

//     return res.status(200).json({
//       success: true,
//       message: "Added Successfully",
//       data: doctorData,
//     });
//   } catch (error) {
//     return res.status(400).json({ message: error.message, success: false });
//   }
// };

exports.addDoctor = async (req, res) => {
  try {
    const { email, name, phone, joiningDate } = req.body;

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ success: false, message: "Doctor with this email already exists" });
    }

    let fileUrls = [];
    if (req.files && req.files.length > 0) {
      fileUrls = await Promise.all(req.files.map((file) => uploadFileToS3(file)));
    }

    const doctorData = await Doctor.create({
      name,
      email,
      phone,
      joiningDate,
      files: fileUrls,
    });

    return res.status(200).json({
      success: true,
      message: "Added Successfully",
      data: doctorData,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message, success: false });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const { page = 0, pageSize = 0, search } = req.query;

    let findObject = {};

    if (search && search !== "") {
      findObject = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      };
    }

    const skip = page * pageSize;
    const totalCount = await Doctor.countDocuments(findObject);
    const doctors = await Doctor.find(findObject)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean()
      .exec();

    return res.status(200).json({ data: doctors, totalCount, success: true });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, joiningDate } = req.body;

    let newFileUrls = [];
    if (req.files && req.files.length > 0) {
      newFileUrls = await Promise.all(req.files.map((file) => uploadFileToS3(file)));
    }

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      id,
      {
        name,
        email,
        phone,
        joiningDate,
        $push: { files: { $each: newFileUrls } }, // append new files
      },
      { new: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Updated Successfully",
      data: updatedDoctor,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message, success: false });
  }
};


exports.deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findByIdAndDelete(id)

    return res.status(200).json({
      success: true,
      message: "Deleted Successfully",
      data: doctor,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message, success: false });
  }
};

exports.searchDoctors = async (req, res) => {
  try {
    const { search } = req.query;

    let findObject = {};

    if (search && search !== "") {
      findObject = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      };
    }

    const doctors = await Doctor.find(findObject)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
      .exec();

    return res.status(200).json({ data: doctors, success: true });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
