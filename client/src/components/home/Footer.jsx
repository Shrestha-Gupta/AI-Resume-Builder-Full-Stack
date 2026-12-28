import React from 'react'

const Footer = () => {
  return (
    <>

<footer className="flex flex-col lg:flex-row lg:flex-nowrap justify-between items-start overflow-hidden gap-10 lg:gap-8 xl:gap-12 py-16 px-6 md:px-16 lg:px-24 xl:px-32 text-[13px] text-gray-500 bg-gradient-to-r from-white via-green-200/60 to-white mt-40">
        <a href="#" className="shrink-0">
            <img src="/logo.svg" alt="logo" className="h-11 w-auto" />
        </a>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-nowrap lg:flex-1 lg:justify-between items-start gap-10 lg:gap-6 xl:gap-12 w-full">
            <div>
                <p className="text-slate-800 font-semibold">Product</p>
                <ul className="mt-2 space-y-2">
                    <li><a href="/" className="hover:text-green-600 transition">Home</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Support</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Pricing</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Affiliate</a></li>
                </ul>
            </div>
            <div>
                <p className="text-slate-800 font-semibold">Resources</p>
                <ul className="mt-2 space-y-2">
                    <li><a href="/" className="hover:text-green-600 transition">Company</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Blogs</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Community</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Careers<span className="text-xs text-white bg-green-600 rounded-md ml-2 px-2 py-1 whitespace-nowrap">We’re hiring!</span></a></li>
                    <li><a href="/" className="hover:text-green-600 transition">About</a></li>
                </ul>
            </div>
            <div>
                <p className="text-slate-800 font-semibold">Legal</p>
                <ul className="mt-2 space-y-2">
                    <li><a href="/" className="hover:text-green-600 transition">Privacy</a></li>
                    <li><a href="/" className="hover:text-green-600 transition">Terms</a></li>
                </ul>
            </div>
            <div className="col-span-2 sm:col-span-3 lg:col-span-1 flex flex-col gap-2 max-w-60 items-start lg:items-end lg:text-right">
                <p>Making every customer feel valued—no matter the size of your audience.</p>
                <div className="flex items-center gap-4 mt-3">
                    <a href="https://github.com/Shrestha-Gupta" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5 hover:text-green-500 transition" aria-hidden="true">
                            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                        </svg>
                    </a>
                    <a href="https://www.linkedin.com/in/shrestha01gupta/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-linkedin size-5 hover:text-green-500 transition" aria-hidden="true">
                            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                            <rect width="4" height="12" x="2" y="9"></rect>
                            <circle cx="4" cy="4" r="2"></circle>
                        </svg>
                    </a>
                    <a href="https://x.com/ShresthaGupta18" target="_blank" rel="noopener noreferrer" aria-label="X">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-4.5 hover:text-green-500 transition" aria-hidden="true">
                            <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
                        </svg>
                    </a>
                </div>
                <p className="mt-3">© 2025 Resume Builder</p>
            </div>
        </div>
    </footer>

       <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');
    
        * {
            font-family: 'Poppins', sans-serif;
        }
    `}</style>
    </>
  )
}

export default Footer
