import mongoose from "mongoose";
import imagekit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";
import fs from 'fs';


// controller for creating a new resume
// POST: /api/resumes/create
export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const {title} = req.body;

        // create new resume
        const newResume = await Resume.create({userId, title})
        // return success message
        return res.status(201).json({message: 'Resume created successfully', resume: newResume})

    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

// controller for deleting a resume
// DELETE: /api/resumes/delete
export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const {resumeId} = req.params;

       await Resume.findOneAndDelete({userId, _id: resumeId})

        // return success message
        return res.status(200).json({message: 'Resume deleted successfully'})

    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}


// get user resume by id
// GET: /api/resumes/get
export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const {resumeId} = req.params;

       const resume = await Resume.findOne({userId, _id: resumeId})

       if(!resume){
        return res.status(404).json({message: "Resume not found"})
       }

        resume.__v = undefined;
        resume.createdAt = undefined;
        resume.updatedAt = undefined;

        return res.status(200).json({resume})

    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

// get resume by id public
// GET: /api/resumes/public
export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params;
        const resume = await Resume.findOne({public: true, _id: resumeId})

        if(!resume){
        return res.status(404).json({message: "Resume not found"})
       }

       return res.status(200).json({resume})
    } catch (error) {
         return res.status(400).json({message: error.message})
    }
}

const isPlainObject = (value) =>
    Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const hasUnsafeKeys = (value) => {
    if (Array.isArray(value)) {
        return value.some(hasUnsafeKeys);
    }
    if (!isPlainObject(value)) {
        return false;
    }
    for (const key of Object.keys(value)) {
        if (key.startsWith('$') || key.includes('.') || UNSAFE_KEYS.has(key)) {
            return true;
        }
        if (hasUnsafeKeys(value[key])) {
            return true;
        }
    }
    return false;
};

const PERSONAL_INFO_KEYS = ['image', 'full_name', 'profession', 'email', 'phone', 'location', 'linkedin', 'website'];
const EXPERIENCE_STRING_KEYS = ['_id', 'company', 'position', 'start_date', 'end_date', 'description'];
const PROJECT_KEYS = ['_id', 'name', 'type', 'description'];
const EDUCATION_KEYS = ['_id', 'institution', 'degree', 'field', 'graduation_date', 'gpa'];
const IGNORED_TOP_LEVEL_KEYS = new Set(['_id', 'userId', '__v', 'createdAt', 'updatedAt']);
const ALLOWED_TOP_LEVEL_KEYS = new Set([
    'title',
    'public',
    'template',
    'accent_color',
    'professional_summary',
    'skills',
    'personal_info',
    'experience',
    'project',
    'education',
]);

const validateStringObject = (obj, allowedKeys, fieldName) => {
    if (!isPlainObject(obj)) {
        return { error: `${fieldName} must be an object` };
    }
    const allowedSet = new Set(allowedKeys);
    const cleaned = {};
    for (const [key, val] of Object.entries(obj)) {
        if (!allowedSet.has(key)) {
            return { error: `Unexpected field "${key}" in ${fieldName}` };
        }
        if (val === undefined) continue;
        if (typeof val !== 'string') {
            return { error: `Field "${key}" in ${fieldName} must be a string` };
        }
        cleaned[key] = val;
    }
    return { value: cleaned };
};

const validateAndBuildResumeUpdate = (raw) => {
    if (!isPlainObject(raw)) {
        return { error: 'Valid resume data is required' };
    }
    if (hasUnsafeKeys(raw)) {
        return { error: 'Update payload contains disallowed keys' };
    }

    const update = {};
    for (const [key, val] of Object.entries(raw)) {
        if (IGNORED_TOP_LEVEL_KEYS.has(key)) continue;
        if (!ALLOWED_TOP_LEVEL_KEYS.has(key)) {
            return { error: `Unexpected field "${key}"` };
        }
        if (val === undefined) continue;

        if (key === 'title' || key === 'template' || key === 'accent_color' || key === 'professional_summary') {
            if (typeof val !== 'string') {
                return { error: `Field "${key}" must be a string` };
            }
            update[key] = val;
        } else if (key === 'public') {
            if (typeof val !== 'boolean') {
                return { error: 'Field "public" must be a boolean' };
            }
            update.public = val;
        } else if (key === 'skills') {
            if (!Array.isArray(val) || !val.every((s) => typeof s === 'string')) {
                return { error: 'Field "skills" must be an array of strings' };
            }
            update.skills = val;
        } else if (key === 'personal_info') {
            const result = validateStringObject(val, PERSONAL_INFO_KEYS, 'personal_info');
            if (result.error) return result;
            update.personal_info = result.value;
        } else if (key === 'experience') {
            if (!Array.isArray(val)) {
                return { error: 'Field "experience" must be an array' };
            }
            const allowedExpKeys = new Set([...EXPERIENCE_STRING_KEYS, 'is_current']);
            const cleanedItems = [];
            for (const item of val) {
                if (!isPlainObject(item)) {
                    return { error: 'Each experience entry must be an object' };
                }
                const cleanedItem = {};
                for (const [k, v] of Object.entries(item)) {
                    if (!allowedExpKeys.has(k)) {
                        return { error: `Unexpected field "${k}" in experience` };
                    }
                    if (v === undefined) continue;
                    if (k === 'is_current') {
                        if (typeof v !== 'boolean') {
                            return { error: 'Field "is_current" in experience must be a boolean' };
                        }
                    } else if (typeof v !== 'string') {
                        return { error: `Field "${k}" in experience must be a string` };
                    }
                    cleanedItem[k] = v;
                }
                cleanedItems.push(cleanedItem);
            }
            update.experience = cleanedItems;
        } else if (key === 'project') {
            if (!Array.isArray(val)) {
                return { error: 'Field "project" must be an array' };
            }
            const cleanedItems = [];
            for (const item of val) {
                const result = validateStringObject(item, PROJECT_KEYS, 'project');
                if (result.error) return result;
                cleanedItems.push(result.value);
            }
            update.project = cleanedItems;
        } else if (key === 'education') {
            if (!Array.isArray(val)) {
                return { error: 'Field "education" must be an array' };
            }
            const cleanedItems = [];
            for (const item of val) {
                const result = validateStringObject(item, EDUCATION_KEYS, 'education');
                if (result.error) return result;
                cleanedItems.push(result.value);
            }
            update.education = cleanedItems;
        }
    }

    return { value: update };
};

// controller for updating a resume
// PUT: /api/resumes/update
export const updateResume = async (req, res) =>{
    try {
        const userId = req.userId;
        const {resumeId, resumeData, removeBackground} = req.body
        const image = req.file;

        if(!resumeId){
            return res.status(400).json({message: 'Resume ID is required'})
        }

        if(!mongoose.Types.ObjectId.isValid(resumeId)){
            return res.status(400).json({message: 'Invalid resume ID'})
        }
        
        let parsedResumeData;
        if(typeof resumeData === 'string'){
            try {
                parsedResumeData = JSON.parse(resumeData)
            } catch {
                return res.status(400).json({message: 'Invalid JSON in resumeData'})
            }
        }else if(isPlainObject(resumeData)){
            parsedResumeData = structuredClone(resumeData)
        }else{
            return res.status(400).json({message: 'Valid resume data is required'})
        }

        const validation = validateAndBuildResumeUpdate(parsedResumeData);
        if(validation.error){
            return res.status(400).json({message: validation.error})
        }
        const resumeDataCopy = validation.value;

        // Enforce ownership before any side effects; return uniform 404 to avoid disclosing existence
        const existingResume = await Resume.findOne({_id: resumeId, userId}).select('_id').lean();
        if(!existingResume){
            return res.status(404).json({message: 'Resume not found'})
        }

        const updatePayload = { ...resumeDataCopy };
        if (updatePayload.personal_info) {
            const personalInfo = updatePayload.personal_info;
            delete updatePayload.personal_info;
            for (const [k, v] of Object.entries(personalInfo)) {
                updatePayload[`personal_info.${k}`] = v;
            }
        }

        if(image){
            try {
                const imageBufferData = fs.createReadStream(image.path)

                const response = await imagekit.files.upload({
                    file: imageBufferData,
                    fileName: 'resume.png',
                    folder: 'user-resumes',
                    transformation: {
                        pre: 'w-300,h-300,fo-face,z-0.75' + (removeBackground ? ',e-bgremove' : '')
                    }
                });

                updatePayload['personal_info.image'] = response.url
            } catch (uploadError) {
                console.error("ImageKit upload failed:", {
                    name: uploadError?.name,
                    message: uploadError?.message,
                });
                return res.status(502).json({message: 'Failed to upload image'})
            }
        }

        const resume = await Resume.findOneAndUpdate(
            {_id: resumeId, userId},
            { $set: updatePayload },
            {new: true}
        )

        if(!resume){
            return res.status(404).json({message: 'Resume not found'})
        }

        return res.status(200).json({message: 'Saved successfully', resume})
    } catch (error) {
        console.error("updateResume failed:", {
            name: error?.name,
            message: error?.message,
        });
        return res.status(500).json({message: 'Internal server error'})
    }
}