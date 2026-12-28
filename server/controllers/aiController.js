import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// controller for enhancing a resume's professional summary
// POST: /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if(!userContent){
            return res.status(400).json({message: 'Missing required fields'})
        }

       const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system", content: "You are an expert in resume writing. Your task is to enhance the professional summary of a resume. The summary should be 1-2 sentences also highlighting key skills, experience, and career objectives. Make it compelling and ATS-friendly. and only return text no options or anything else." },
                {
                    role: "user",
                    content: userContent,
                },
    ],
        })

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({enhancedContent})
    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

// controller for enhancing a resume's job description
// POST: /api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if(!userContent){
            return res.status(400).json({message: 'Missing required fields'})
        }

       const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system",
                 content: "You are an expert in resume writing. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else." },
                {
                    role: "user",
                    content: userContent,
                },
    ],
        })

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({enhancedContent})
    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

const isPlainObject = (value) =>
    Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const validateOptionalStringFields = (source, keys, sectionName) => {
    const result = {};
    for (const key of keys) {
        const value = source[key];
        if (value === undefined) {
            result[key] = '';
            continue;
        }
        if (typeof value !== 'string') {
            return { error: `AI service returned invalid "${key}" in ${sectionName}` };
        }
        result[key] = value.trim();
    }
    return { value: result };
};

const PERSONAL_INFO_KEYS = ['image', 'full_name', 'profession', 'email', 'phone', 'location', 'linkedin', 'website'];
const EXPERIENCE_STRING_KEYS = ['company', 'position', 'start_date', 'end_date', 'description'];
const PROJECT_KEYS = ['name', 'type', 'description'];
const EDUCATION_KEYS = ['institution', 'degree', 'field', 'graduation_date', 'gpa'];

const validateAndNormalizeAIResume = (parsedData) => {
    if (!isPlainObject(parsedData)) {
        return { error: 'AI service returned an unexpected response structure' };
    }

    if (parsedData.professional_summary !== undefined && typeof parsedData.professional_summary !== 'string') {
        return { error: 'AI service returned invalid professional_summary' };
    }
    const professional_summary = parsedData.professional_summary === undefined
        ? ''
        : parsedData.professional_summary.trim();

    if (parsedData.skills !== undefined && !Array.isArray(parsedData.skills)) {
        return { error: 'AI service returned invalid skills structure' };
    }
    const skills = [];
    for (const s of parsedData.skills || []) {
        if (typeof s !== 'string') {
            return { error: 'AI service returned invalid skills entry' };
        }
        const trimmed = s.trim();
        if (trimmed) skills.push(trimmed);
    }

    if (parsedData.personal_info !== undefined && !isPlainObject(parsedData.personal_info)) {
        return { error: 'AI service returned invalid personal_info structure' };
    }
    const personalInfoResult = validateOptionalStringFields(
        parsedData.personal_info || {},
        PERSONAL_INFO_KEYS,
        'personal_info'
    );
    if (personalInfoResult.error) return personalInfoResult;

    if (parsedData.experience !== undefined && !Array.isArray(parsedData.experience)) {
        return { error: 'AI service returned invalid experience structure' };
    }
    const experience = [];
    for (const item of parsedData.experience || []) {
        if (!isPlainObject(item)) {
            return { error: 'AI service returned invalid experience entry' };
        }
        const fieldsResult = validateOptionalStringFields(item, EXPERIENCE_STRING_KEYS, 'experience');
        if (fieldsResult.error) return fieldsResult;
        if (item.is_current !== undefined && typeof item.is_current !== 'boolean') {
            return { error: 'AI service returned invalid "is_current" in experience' };
        }
        const normalized = {
            ...fieldsResult.value,
            is_current: item.is_current === undefined ? false : item.is_current,
        };
        if (normalized.company || normalized.position || normalized.start_date || normalized.end_date || normalized.description) {
            experience.push(normalized);
        }
    }

    if (parsedData.project !== undefined && !Array.isArray(parsedData.project)) {
        return { error: 'AI service returned invalid project structure' };
    }
    const project = [];
    for (const item of parsedData.project || []) {
        if (!isPlainObject(item)) {
            return { error: 'AI service returned invalid project entry' };
        }
        const fieldsResult = validateOptionalStringFields(item, PROJECT_KEYS, 'project');
        if (fieldsResult.error) return fieldsResult;
        const normalized = fieldsResult.value;
        if (normalized.name || normalized.type || normalized.description) {
            project.push(normalized);
        }
    }

    if (parsedData.education !== undefined && !Array.isArray(parsedData.education)) {
        return { error: 'AI service returned invalid education structure' };
    }
    const education = [];
    for (const item of parsedData.education || []) {
        if (!isPlainObject(item)) {
            return { error: 'AI service returned invalid education entry' };
        }
        const fieldsResult = validateOptionalStringFields(item, EDUCATION_KEYS, 'education');
        if (fieldsResult.error) return fieldsResult;
        const normalized = fieldsResult.value;
        if (normalized.institution || normalized.degree || normalized.field || normalized.graduation_date || normalized.gpa) {
            education.push(normalized);
        }
    }

    return {
        value: {
            professional_summary,
            skills,
            personal_info: personalInfoResult.value,
            experience,
            project,
            education,
        },
    };
};

// controller for uploading a resume to the database
// POST: /api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (typeof resumeText !== 'string' || !resumeText.trim()) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const systemPrompt = [
            "You are an expert AI agent that extracts structured data from resume text.",
            "Return only a single valid JSON object matching the requested schema.",
            "Do not include markdown code fences, comments, or any text before or after the JSON.",
            "Only extract information present in the resume text. Use empty strings or empty arrays for missing fields."
        ].join(" ");

        const expectedSchema = {
            professional_summary: "",
            skills: [""],
            personal_info: {
                image: "",
                full_name: "",
                profession: "",
                email: "",
                phone: "",
                location: "",
                linkedin: "",
                website: "",
            },
            experience: [
                {
                    company: "",
                    position: "",
                    start_date: "",
                    end_date: "",
                    description: "",
                    is_current: false,
                }
            ],
            project: [
                {
                    name: "",
                    type: "",
                    description: "",
                }
            ],
            education: [
                {
                    institution: "",
                    degree: "",
                    field: "",
                    graduation_date: "",
                    gpa: "",
                }
            ],
        };

        const userPrompt = `Extract data from the following resume text into a JSON object with this exact structure (replace example empty values with extracted values; return [] for missing array sections):\n\nSchema:\n${JSON.stringify(expectedSchema, null, 2)}\n\nResume text:\n${resumeText.trim()}`;

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: 'json_object' },
        });

        const rawContent = response?.choices?.[0]?.message?.content;
        if (typeof rawContent !== 'string' || !rawContent.trim()) {
            return res.status(502).json({ message: 'AI service returned an empty response' });
        }

        const cleanedContent = rawContent
            .trim()
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```$/, '');

        let parsedData;
        try {
            parsedData = JSON.parse(cleanedContent);
        } catch {
            return res.status(502).json({ message: 'AI service returned invalid JSON' });
        }

        const validation = validateAndNormalizeAIResume(parsedData);
        if (validation.error) {
            return res.status(502).json({ message: validation.error });
        }

        const safeTitle = typeof title === 'string' && title.trim() ? title.trim() : undefined;
        const newResume = await Resume.create({
            ...validation.value,
            userId,
            ...(safeTitle ? { title: safeTitle } : {}),
            public: false,
        });

        res.json({ resumeId: newResume._id });
    } catch (error) {
        console.error("uploadResume failed:", {
            status: error?.status,
            code: error?.code,
            type: error?.type,
            message: error?.message,
        });
        if (typeof error?.status === 'number') {
            return res.status(502).json({ message: 'AI service failed to process the resume' });
        }
        return res.status(500).json({ message: 'Failed to upload resume' });
    }
}