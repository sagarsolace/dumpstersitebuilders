DUMPSTER SITE BUILDERS — dumpstersitebuilders.com
Static website: plain HTML + CSS + a small JS file. No framework or third-party
build dependencies are required. Run `npm run build` to copy the deployable site
into `dist`.

PAGES (16)
  index.html                      Home
  services.html                   Services overview
    dumpster-websites.html        Service: Dumpster websites
    booking-integration.html      Service: Booking integration (Docket / iCANS)
    local-seo.html                Service: Local SEO & Google Business Profile
    automation.html               Service: Automation
  work.html                       Our work
    case-study-mgm-dumpsters.html Case study: MGM Dumpsters
    case-study-gss-dumpsters.html Case study: GSS Dumpsters
  pricing.html                    Packages (quote-based)
  about.html                      About the company
  faq.html                        FAQ
  contact.html                    Free mockup form + free website review form
  thank-you.html                  Shown after a form is sent
  privacy.html                    Privacy policy
  404.html                        Page not found
  sitemap.xml, robots.txt         For Google

FOLDERS
  assets/css/styles.css           All styles
  assets/js/main.js               Mobile menu + footer year
  assets/img/                     Logo, favicon, illustrations, client screenshots

FORMS
  Both forms post to FormSubmit (formsubmit.co) and arrive at hello@dumpstersitebuilders.com.
  The first time a form is submitted, FormSubmit emails that address a one-time activation link.
  Click it, and every form after that is delivered. After sending, visitors land on thank-you.html.

DEPLOY ON HOSTINGER
  1. Connect the GitHub repository as a Web App.
  2. Use `npm install` as the install command and `npm run build` as the build command.
  3. Set the output directory to `dist` and use Node.js 18 or newer.
  4. Set up hello@dumpstersitebuilders.com with your email provider before testing the forms.
  5. Add the domain dumpstersitebuilders.com and follow Hostinger's DNS steps.

DEPLOY ON VERCEL
  1. Create a new Vercel project and upload this folder (or push it to a GitHub repo and import it).
  2. Framework preset: "Other". Build command: `npm run build`. Output directory: `dist`.
  3. Add the domain dumpstersitebuilders.com in Project > Settings > Domains and follow the DNS steps.
  4. Set up hello@dumpstersitebuilders.com with your email provider before testing the forms.
