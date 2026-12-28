import React from 'react'
import ClassicTemplate from './templates/ClassicTemplate'
import ModernTemplate from './templates/ModernTemplate'
import MinimalTemplate from './templates/MinimalTemplate'
import MinimalImageTemplate from './templates/MinimalImageTemplate'

const ResumePreview = ({data, template, accentColor, classes = ""}) => {

    const renderTemplate = ()=>{
        switch (template) {
            case "modern":
                return <ModernTemplate data={data} accentColor={accentColor}/>;
            case "minimal":
                return <MinimalTemplate data={data} accentColor={accentColor}/>;
            case "minimal-image":
                return <MinimalImageTemplate data={data} accentColor={accentColor}/>;

            default:
                return <ClassicTemplate data={data} accentColor={accentColor}/>;
        }
    }

  return (
    <div className='w-full bg-gray-100 print:bg-white'>
      <div id="resume-preview" className={"w-full max-w-full border border-gray-200 print:shadow-none print:border-none " + classes}>
        {renderTemplate()}
      </div>

      <style>
        {`
        #resume-preview {
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        #resume-preview *,
        #resume-preview *::before,
        #resume-preview *::after {
          min-width: 0;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        #resume-preview svg {
          flex-shrink: 0;
        }
        @page {
          size: A4;
          margin: 12mm;
        }
        @media print {
          html, body {
            width: auto;
            height: auto;
            min-height: 0;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #resume-preview {
            position: static !important;
            width: 100% !important;
            max-width: none !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
          }
          #resume-preview > div {
            max-width: none !important;
            width: 100% !important;
          }
          #resume-preview h1,
          #resume-preview h2,
          #resume-preview h3 {
            break-after: avoid;
            page-break-after: avoid;
          }
          #resume-preview .resume-entry {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
        `}
      </style>
    </div>
  )
}

export default ResumePreview
