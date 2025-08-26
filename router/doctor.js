const express = require("express");
const {
  addDoctor,
  getDoctors,
  updateDoctor,
  deleteDoctor,
  searchDoctors,
} = require("../controller/doctor");
const upload = require("../middleware/upload");

const router = express.Router();

router.post("/adddoctor", upload.array("files", 10), addDoctor);
router.get("/getdoctors", getDoctors);
router.put("/updatedoctor/:id", upload.array("files", 10), updateDoctor);
router.delete("/deletedoctor/:id", deleteDoctor);
router.get("/searchdoctors", searchDoctors);

module.exports = router;
