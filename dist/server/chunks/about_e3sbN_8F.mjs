import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, P as defineScriptVars, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { n as getSettings, t as contactInfo } from "./settings_CBqP9hDw.mjs";
import { T as services } from "./data_BAzaBBMo.mjs";
import { r as breadcrumbs, s as localBusiness, t as $$Base } from "./Base_Bck5i2A4.mjs";
import { t as $$Photo } from "./Photo_Bnv47Uhb.mjs";
import { t as $$PageHero } from "./PageHero_cIlO3zIv.mjs";
import { t as $$CtaBand } from "./CtaBand_B8Z5joRS.mjs";
//#region src/lib/content/leadership.ts
var BOARD_OF_DIRECTORS = [
	{
		slug: "saurabh-virnodkar",
		group: "board",
		name: "Mr. Saurabh Virnodkar",
		role: "Director – Technology & Infrastructure",
		area: "Technology & Infrastructure",
		founder: true,
		initials: "SV",
		vision: [
			"Virnobyte’s vision is to establish a technology-driven organization recognized for delivering resilient, secure, scalable, and future-ready IT solutions to businesses of all sizes.",
			"We are committed to continuously expanding our capabilities across IT infrastructure, enterprise hardware, networking, cybersecurity, cloud computing, data backup and recovery, systems integration, and technical support, enabling our clients to operate with greater efficiency, resilience, and confidence.",
			"At Virnobyte, technology is regarded as a strategic business enabler—addressing complex operational challenges, enhancing productivity, minimizing downtime, strengthening security, and supporting sustainable long-term growth. Our approach is centred on adopting advanced and emerging technologies while maintaining rigorous standards of quality, reliability, innovation, security, and service excellence.",
			"As Virnobyte continues to expand, the organization will strategically invest in advanced technical capabilities, skilled professionals, streamlined service delivery frameworks, robust infrastructure, and emerging technologies. The long-term objective is to establish Virnobyte as a trusted technology partner for businesses across India, delivering measurable value and supporting their ongoing digital transformation."
		]
	},
	{
		slug: "aditya-karad",
		group: "board",
		name: "Mr. Aditya Karad",
		role: "Director – Business Resources",
		area: "Business Resources",
		founder: true,
		initials: "AK",
		vision: [
			"Virnobyte’s vision is to establish a strategically resource-driven, operationally efficient, competitive, and resilient organization supported by dependable business resources, strong commercial partnerships, and sustainable procurement practices.",
			"The organization is committed to developing comprehensive resource management frameworks, reliable vendor and supplier networks, efficient procurement systems, strategic sourcing capabilities, structured inventory management, and effective resource allocation that support operational excellence and long-term business growth.",
			"At Virnobyte, effective business resource management is regarded as a fundamental pillar of organizational strength and competitive advantage. By establishing strategic relationships with manufacturers, distributors, suppliers, and industry partners, optimizing procurement processes, maintaining rigorous product quality standards, and ensuring the timely availability of essential business resources, we aim to enhance operational efficiency and deliver consistent value to customers and stakeholders.",
			"As Virnobyte continues to expand, the focus will remain on strengthening supply chain capabilities, developing strategic vendor partnerships, enhancing procurement efficiency, expanding resource availability, and building a robust business resource ecosystem. The long-term objective is to support responsible nationwide expansion, strengthen organizational capabilities, and establish a sustainable foundation for Virnobyte’s growth within India’s technology and IT infrastructure industry."
		]
	},
	{
		slug: "sagar-bansode",
		group: "board",
		name: "Mr. Sagar Bansode",
		role: "Director – Human Resources & Corporate Affairs",
		area: "Human Resources & Corporate Affairs",
		founder: true,
		initials: "SB",
		vision: [
			"Virnobyte’s vision is to cultivate a professional, disciplined, people-centric, and well-governed organization where employees are empowered to develop, perform at a high level, and contribute with confidence and accountability.",
			"The organization is committed to establishing robust human resources frameworks, transparent workplace policies, efficient administrative systems, structured employee development programs, effective legal coordination, and a positive organizational culture that supports both workforce excellence and sustainable business growth.",
			"At Virnobyte, people are recognized as a critical foundation of organizational strength. By attracting capable talent, fostering continuous professional development, maintaining equitable and transparent employment practices, and ensuring efficient administrative operations, we aim to build a dependable, engaged, and high-performing workforce.",
			"As Virnobyte continues to expand, the focus will remain on strengthening organizational structure, employee engagement, workforce governance, compliance processes, internal administration, and cross-functional coordination to support responsible, scalable, and sustainable growth."
		]
	}
];
var EXECUTIVE_MANAGEMENT = [{
	slug: "shubham-virnodkar",
	group: "executive",
	name: "Mr. Shubham Virnodkar",
	role: "Legal, Finance & Corporate Governance",
	area: "Legal, Finance & Corporate Governance",
	founder: false,
	initials: "SV",
	vision: [
		"Virnobyte’s vision is to build a financially resilient, legally compliant, transparent, and responsibly governed organization positioned for sustainable long-term growth.",
		"The organization is committed to maintaining rigorous financial discipline, strategic budgeting, accurate financial reporting, regulatory compliance, enterprise risk management, and sound corporate governance while supporting Virnobyte’s broader strategic objectives and expansion initiatives.",
		"At Virnobyte, strong financial stewardship, legal integrity, and governance excellence are regarded as fundamental pillars for establishing credibility and long-term trust with customers, employees, business partners, investors, regulators, and other key stakeholders.",
		"As Virnobyte continues to scale, the focus will remain on developing robust financial, legal, compliance, and governance frameworks that strengthen accountability, support informed executive decision-making, mitigate organizational risk, safeguard business interests, and enable responsible expansion into new markets and strategic opportunities."
	]
}, {
	slug: "sandesh-autade",
	group: "executive",
	name: "Mr. Sandesh Autade",
	role: "Client Acquisition & Business Development",
	area: "Client Acquisition & Business Development",
	founder: false,
	initials: "SA",
	vision: [
		"Virnobyte’s vision is to cultivate enduring business relationships by developing a comprehensive understanding of each client’s technology requirements and delivering reliable, cost-efficient, scalable, and business-focused IT solutions.",
		"Our objective extends beyond the delivery of products and services. We strive to establish Virnobyte as a strategic technology partner that supports clients through professional engagement, transparent communication, responsive technical assistance, and solutions aligned with their operational and commercial priorities.",
		"Virnobyte is committed to expanding its presence across the corporate, SME, and enterprise segments by strengthening client acquisition, strategic partnerships, service excellence, and long-term account relationships.",
		"As the organization continues to grow, we will further enhance our capabilities across IT hardware, networking infrastructure, Annual Maintenance Contract services, security solutions, software support, systems integration, and technology consulting. Our focus will remain on delivering sustainable business value, strengthening customer relationships, and creating mutually beneficial partnerships that contribute to long-term growth."
	]
}];
var LEADERS = [...BOARD_OF_DIRECTORS, ...EXECUTIVE_MANAGEMENT];
var COMPANY_VISION = "To become a trusted technology solutions company across India by delivering reliable IT services, innovative infrastructure solutions and long-term business value.";
//#endregion
//#region src/pages/about.astro
var about_exports = /* @__PURE__ */ __exportAll({
	default: () => $$About,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$About = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$About;
	const s = getSettings();
	const c = contactInfo(s);
	const svc = services();
	(/* @__PURE__ */ new Date()).getFullYear() - s.business.foundedYear;
	const crumbs = [{
		name: "Home",
		href: "/"
	}, {
		name: "About",
		href: "/about"
	}];
	const co = s.company;
	const PROFILE = [
		{
			k: "Registered name",
			v: co.legalName
		},
		{
			k: "Company type",
			v: co.companyType
		},
		{
			k: "CIN",
			v: co.cin
		},
		{
			k: "Incorporated",
			v: co.incorporatedOn
		},
		{
			k: "GSTIN",
			v: co.gstin
		},
		{
			k: "PAN",
			v: co.pan
		},
		{
			k: "TAN",
			v: co.tan
		},
		{
			k: "Udyam (MSME)",
			v: co.udyam ? `${co.udyam}${co.msmeCategory ? ` · ${co.msmeCategory}` : ""}` : ""
		},
		{
			k: "Startup India (DPIIT)",
			v: co.dpiit
		},
		{
			k: "Founders",
			v: LEADERS.filter((l) => l.founder).map((l) => l.name.replace(/^Mr\.\s*/, "")).join(" & ")
		},
		{
			k: "Accounts & billing",
			v: [co.accountsEmail, co.billingPhone].filter(Boolean).join(" · ")
		},
		{
			k: "Website",
			v: co.website
		},
		{
			k: "Registered office",
			v: co.registeredOffice,
			wide: true
		}
	].filter((r) => r.v);
	const OVERVIEW = [
		{
			k: "Legal name",
			v: "Virnobyte Private Limited"
		},
		{
			k: "Business journey began",
			v: "2019"
		},
		{
			k: "Incorporation date",
			v: "28 April 2026"
		},
		{
			k: "Head office",
			v: "Pune, Maharashtra"
		},
		{
			k: "Branch",
			v: "Ranjangaon, Maharashtra"
		},
		{
			k: "Industry",
			v: "Information Technology and Technology Solutions"
		},
		{
			k: "Business model",
			v: "B2B, B2C and B2G"
		},
		{
			k: "Business service coverage",
			v: "PAN India"
		},
		{
			k: "Product sales",
			v: "All Over India"
		},
		{
			k: "Website",
			v: "https://virnobyte.com/"
		}
	];
	const JOURNEY = [
		{
			year: "2019 | Amplec Solutions and Services",
			text: "The beginning. Our business journey began as Amplec Solutions and Services, a proprietorship firm, laying the foundation for our future growth in the technology industry."
		},
		{
			year: "2022 | Virnobyte Solution and Services",
			text: "A new identity and broader vision. The business evolved under a new name, reflecting our ambition to serve the wider technology requirements of individuals, businesses and organisations."
		},
		{
			year: "28 April 2026 | Virnobyte Private Limited",
			text: "A new corporate chapter. The incorporation of Virnobyte Private Limited marked an important milestone, with a focus on enterprise IT infrastructure, AMC, bulk hardware supply, networking and technology solutions across India."
		}
	];
	const MISSION_POINTS = [
		"Deliver reliable and cost-effective technology solutions.",
		"Help businesses reduce IT downtime and improve productivity.",
		"Make quality technology accessible to organisations of every size.",
		"Build long-term relationships through transparency and accountability.",
		"Continuously strengthen our capabilities and adopt industry best practices."
	];
	const CORE_SERVICES = [
		{
			num: "01",
			title: "IT Annual Maintenance Contracts (AMC)",
			desc: "Preventive maintenance, troubleshooting and technical support for offices, factories and institutions.",
			href: "/services/amc-services"
		},
		{
			num: "02",
			title: "Enterprise hardware and bulk supply",
			desc: "Procurement of laptops, desktops, workstations, servers, printers, networking equipment and IT accessories.",
			href: "/services/hardware-solutions"
		},
		{
			num: "03",
			title: "Laptop and desktop sales",
			desc: "New and preowned & tested computers for personal, educational, professional and enterprise requirements.",
			href: "/products"
		},
		{
			num: "04",
			title: "IT infrastructure solutions",
			desc: "Planning, deployment, management and maintenance of IT environments.",
			href: "/services/custom-it-solutions"
		},
		{
			num: "05",
			title: "Networking solutions",
			desc: "Structured cabling, LAN, Wi-Fi, network mapping, configuration and troubleshooting.",
			href: "/services/networking"
		},
		{
			num: "06",
			title: "CCTV and security solutions",
			desc: "Surveillance installation, configuration and maintenance for residential, commercial and industrial environments.",
			href: "/services/cctv-installation"
		},
		{
			num: "07",
			title: "Laptop and computer rental",
			desc: "Flexible rentals for business operations, training and temporary projects.",
			href: "/services/it-consulting"
		},
		{
			num: "08",
			title: "Computer repair and technical support",
			desc: "Diagnostics, hardware repairs, upgrades, software troubleshooting and system optimisation.",
			href: "/services/computer-repair"
		},
		{
			num: "09",
			title: "Software and cloud solutions",
			desc: "Software installation, business software assistance, data backup and cloud technology guidance.",
			href: "/services/software-solutions"
		},
		{
			num: "10",
			title: "Website development and digital solutions",
			desc: "Business websites and digital solutions to strengthen an organisation’s online presence.",
			href: "/services/website-development"
		},
		{
			num: "11",
			title: "Cybersecurity and data protection",
			desc: "Antivirus assistance, security guidance, backup support and infrastructure security advice.",
			href: "/services/virus-removal"
		},
		{
			num: "12",
			title: "Power and electrical infrastructure",
			desc: "UPS, inverter, power backup and associated electrical infrastructure support.",
			href: "/services/inverter-installation"
		}
	];
	const DIVISIONS = [
		{
			tag: "B2B | Business to Business",
			desc: "Corporate IT maintenance, bulk hardware supply, managed IT support, networking and enterprise infrastructure solutions."
		},
		{
			tag: "B2C | Business to Consumer",
			desc: "Laptop and desktop sales, computer repair, upgrades and individual technology requirements."
		},
		{
			tag: "B2G | Business to Government",
			desc: "IT hardware supply, infrastructure and technology services for public sector requirements, subject to applicable procurement and eligibility conditions."
		}
	];
	const COVERAGE = [
		{
			type: "Individual Services (B2C)",
			area: "Pune & Pimpri-Chinchwad"
		},
		{
			type: "Business Services (B2B)",
			area: "PAN India"
		},
		{
			type: "Government Services (B2G)",
			area: "PAN India"
		},
		{
			type: "Product Sales",
			area: "All Over India"
		}
	];
	const WHY_CHOOSE = [
		"Multiple technology solutions under one roof.",
		"PAN-India business service capabilities and corporate IT support.",
		"New and preowned & tested IT hardware options.",
		"Customised solutions based on business requirements.",
		"Remote and on-site technical assistance, subject to service coverage.",
		"Transparent communication, quotations and technology consultation."
	];
	const VALUES = [
		{
			t: "Integrity",
			d: "Honesty, transparency and professionalism."
		},
		{
			t: "Customer commitment",
			d: "Understand requirements and recommend suitable solutions."
		},
		{
			t: "Innovation",
			d: "Explore better technologies and service methods."
		},
		{
			t: "Accountability",
			d: "Take responsibility for commitments and service delivery."
		},
		{
			t: "Quality",
			d: "Focus on reliable products and technical solutions."
		},
		{
			t: "Continuous improvement",
			d: "Strengthen skills, processes and customer experience."
		}
	];
	const CERTIFICATES = [
		{
			id: "dpiit",
			title: "Certificate of Recognition",
			authority: "Ministry of Commerce & Industry · DPIIT",
			subtitle: "Government of India · Startup India",
			regLabel: "Certificate No.",
			regNumber: "DIPP264419",
			date: "29-05-2026",
			validity: "Valid up to 27-04-2036",
			description: "Recognized as an innovative startup working in the IT Services sector under the Startup India initiative.",
			image: "/certificates/certificate-1.jpg",
			badge: "Startup India"
		},
		{
			id: "mca",
			title: "Certificate of Incorporation",
			authority: "Ministry of Corporate Affairs",
			subtitle: "Central Registration Centre, Govt. of India",
			regLabel: "CIN",
			regNumber: "U95111PN2026PTC255068",
			date: "28-04-2026",
			validity: "Company Limited by Shares",
			description: "Incorporated under the Companies Act, 2013 as Virnobyte Private Limited.",
			image: "/certificates/certificate-5.jpg",
			badge: "MCA Incorporated"
		},
		{
			id: "gst",
			title: "GST Registration Certificate",
			authority: "Goods & Services Tax Network",
			subtitle: "Government of India · Form GST REG-06",
			regLabel: "GSTIN",
			regNumber: "27AAMCV1703G1ZD",
			date: "09-05-2026",
			validity: "Regular Taxpayer",
			description: "Government-registered GST enterprise authorized for computer hardware, IT networking & repair services.",
			image: "/certificates/certificate-6.jpg",
			badge: "GST Certified"
		},
		{
			id: "msme",
			title: "Udyam Registration Certificate",
			authority: "Ministry of Micro, Small & Medium Enterprises",
			subtitle: "Government of India · MSME",
			regLabel: "Udyam Reg. No.",
			regNumber: "UDYAM-MH-26-1136149",
			date: "09-05-2026",
			validity: "Enterprise Type: Micro",
			description: "National Industry Classification for computer consultancy, peripheral hardware & IT support services.",
			image: "/certificates/certificate-3.jpg",
			badge: "MSME Certified"
		},
		{
			id: "pan",
			title: "Corporate Permanent Account Number (e-PAN)",
			authority: "Income Tax Department",
			subtitle: "Government of India",
			regLabel: "PAN",
			regNumber: "AAMCV1703G",
			date: "28-04-2026",
			validity: "Permanent Corporate Tax ID",
			description: "Statutory corporate permanent account number issued to Virnobyte Private Limited.",
			image: "/certificates/certificate-4.jpg",
			badge: "Income Tax"
		},
		{
			id: "tan",
			title: "Tax Deduction Account Number (TAN)",
			authority: "Income Tax Department",
			subtitle: "Government of India",
			regLabel: "TAN",
			regNumber: "PNEV29601F",
			date: "28-04-2026",
			validity: "Section 397(1) Compliant",
			description: "Tax Deduction & Collection Account allotment under the Income Tax Act for compliant corporate operations.",
			image: "/certificates/certificate-2.jpg",
			badge: "Income Tax"
		}
	];
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": "About Virnobyte Private Limited - IT Solutions Company",
		"description": "Discover Virnobyte Private Limited, a Pune-based IT solutions company offering PAN-India corporate IT AMC, enterprise hardware supply, networking and IT infrastructure services.",
		"canonical": "/about",
		"image": "/og/pages/about.jpg",
		"jsonLd": [localBusiness(Astro.site, s), breadcrumbs(Astro.site, crumbs)],
		"data-astro-cid-ta2fbyqs": true
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "PageHero", $$PageHero, {
		"crumbs": crumbs,
		"eyebrow": "Connecting Technology. Empowering Businesses.",
		"title": "About Virnobyte Private Limited",
		"lede": "Virnobyte Private Limited is an Indian IT services and technology solutions company headquartered in Pune, Maharashtra. Our business journey began in 2019, and Virnobyte Private Limited was incorporated on 28 April 2026.",
		"image": "virnobyte-custom-it-solutions-server",
		"imageAlt": "Server rack with organised network cabling",
		"data-astro-cid-ta2fbyqs": true
	})}  ${maybeRenderHead($$result)}<section class="section" data-astro-cid-ta2fbyqs> <div class="wrap about" data-astro-cid-ta2fbyqs> <div class="prose" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>01 / Company Overview</span> <h2 data-astro-cid-ta2fbyqs>Connecting Technology. Empowering Businesses.</h2> <p data-astro-cid-ta2fbyqs>
Virnobyte Private Limited is an Indian IT services and technology solutions company headquartered in Pune, Maharashtra.
          Our business journey began in 2019, and Virnobyte Private Limited was incorporated on 28 April 2026.
</p> <p data-astro-cid-ta2fbyqs>
We provide IT infrastructure solutions, annual maintenance contracts, enterprise hardware supply, computer sales,
          technical support, networking, security solutions and technology consulting. Our objective is to help businesses,
          institutions, government organisations and individuals build reliable, secure and efficient technology environments.
</p> <p data-astro-cid-ta2fbyqs>
From individual computer requirements to enterprise IT infrastructure projects, we aim to provide practical,
          cost-effective and dependable technology solutions under one roof.
</p> <p class="cert-jump-note" data-astro-cid-ta2fbyqs> <a href="#certificates" class="cert-jump-btn" data-astro-cid-ta2fbyqs> <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" data-astro-cid-ta2fbyqs></path> <polyline points="9 12 11 14 15 10" data-astro-cid-ta2fbyqs></polyline> </svg> <span data-astro-cid-ta2fbyqs>View our 6 Government Registrations &amp; Certifications ↓</span> </a> </p> </div> <div class="side" data-reveal data-astro-cid-ta2fbyqs> <div class="card vb-overview-card" data-astro-cid-ta2fbyqs> <h2 data-astro-cid-ta2fbyqs>Company overview</h2> <dl class="vb-overview-list" data-astro-cid-ta2fbyqs> ${OVERVIEW.map((row) => renderTemplate`<div class="vb-overview-row" data-astro-cid-ta2fbyqs> <dt data-astro-cid-ta2fbyqs>${row.k}</dt> <dd data-astro-cid-ta2fbyqs>${row.v}</dd> </div>`)} </dl> </div> </div> </div> </section>  <section class="section vb-purple-band" id="journey" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>02 / Our Journey</span> <h2 data-astro-cid-ta2fbyqs>Three identities. One vision. A continuous journey of growth.</h2> <p class="lede" data-astro-cid-ta2fbyqs>Our journey reflects dedication, continuous learning and a commitment to delivering reliable technology solutions.</p> </div> <ol class="vb-timeline" data-astro-cid-ta2fbyqs> ${JOURNEY.map((step, idx) => renderTemplate`<li class="vb-milestone" data-reveal${addAttribute(`--stagger:${idx}`, "style")} data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>${step.year}</h3> <p data-astro-cid-ta2fbyqs>${step.text}</p> </li>`)} </ol> <div class="vb-vm-grid" data-reveal data-astro-cid-ta2fbyqs> <div class="card mv vb-card-soft" data-astro-cid-ta2fbyqs> <h2 data-astro-cid-ta2fbyqs>Our vision</h2> <p data-astro-cid-ta2fbyqs>${COMPANY_VISION}</p> <a class="mv-link" href="#leadership" data-astro-cid-ta2fbyqs>Meet our founding directors ↓</a> </div> <div class="card mv vb-card-soft" data-astro-cid-ta2fbyqs> <h2 data-astro-cid-ta2fbyqs>Our mission</h2> <ul class="vb-bullet-list" data-astro-cid-ta2fbyqs> ${MISSION_POINTS.map((pt) => renderTemplate`<li data-astro-cid-ta2fbyqs>${pt}</li>`)} </ul> </div> </div> </div> </section>  <section class="section section--white" id="core-services" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>03 / What We Do</span> <h2 data-astro-cid-ta2fbyqs>Our core services</h2> <p class="lede" data-astro-cid-ta2fbyqs>Technology solutions for personal, commercial, institutional and industrial requirements.</p> </div> <div class="vb-services-grid" data-astro-cid-ta2fbyqs> ${CORE_SERVICES.map((item) => renderTemplate`<a${addAttribute(item.href, "href")} class="vb-svc-card" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-svc-num" data-astro-cid-ta2fbyqs>${item.num}</span> <h3 data-astro-cid-ta2fbyqs>${item.title}</h3> <p data-astro-cid-ta2fbyqs>${item.desc}</p> <span class="vb-svc-link" data-astro-cid-ta2fbyqs>Explore service →</span> </a>`)} </div> </div> </section>  <section class="section vb-purple-band" id="who-we-serve" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>04 / Markets &amp; Coverage</span> <h2 data-astro-cid-ta2fbyqs>Who we serve</h2> <p class="lede" data-astro-cid-ta2fbyqs>Solutions tailored to the requirements of different customers and organisations.</p> </div> <div class="vb-div-grid" data-astro-cid-ta2fbyqs> ${DIVISIONS.map((d) => renderTemplate`<div class="vb-div-card" data-reveal data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>${d.tag}</h3> <p data-astro-cid-ta2fbyqs>${d.desc}</p> </div>`)} </div> <div class="vb-markets-split" data-reveal data-astro-cid-ta2fbyqs> <div class="card vb-card-white" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>Industries we serve</h3> <p class="muted" style="margin:0;line-height:1.65" data-astro-cid-ta2fbyqs>
Manufacturing and engineering, automobile and automotive components, IT companies, corporate offices, MSMEs,
            healthcare, education, warehousing and logistics, retail, commercial businesses, government organisations and startups.
</p> </div> <div class="card vb-card-white" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>Our service coverage</h3> <table class="vb-cov-table" data-astro-cid-ta2fbyqs> <thead data-astro-cid-ta2fbyqs> <tr data-astro-cid-ta2fbyqs><th data-astro-cid-ta2fbyqs>Customer Type</th><th data-astro-cid-ta2fbyqs>Service Coverage</th></tr> </thead> <tbody data-astro-cid-ta2fbyqs> ${COVERAGE.map((row) => renderTemplate`<tr data-astro-cid-ta2fbyqs><td data-astro-cid-ta2fbyqs>${row.type}</td><td data-astro-cid-ta2fbyqs><strong data-astro-cid-ta2fbyqs>${row.area}</strong></td></tr>`)} </tbody> </table> <p class="small muted" style="margin:10px 0 0" data-astro-cid-ta2fbyqs>Business and government projects are assessed according to scope, location and agreed service arrangements.</p> </div> </div> </div> </section>  <section class="section section--white" id="commitment" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>05 / People &amp; Principles</span> <h2 data-astro-cid-ta2fbyqs>Our commitment</h2> <p class="lede" data-astro-cid-ta2fbyqs>Building sustainable relationships through dependable technology solutions.</p> </div> <div class="vb-why-box" data-reveal data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>Why choose Virnobyte?</h3> <ul class="vb-why-grid" data-astro-cid-ta2fbyqs> ${WHY_CHOOSE.map((w) => renderTemplate`<li data-astro-cid-ta2fbyqs>${w}</li>`)} </ul> </div> <h3 style="margin:28px 0 14px;font-size:1.25rem" data-astro-cid-ta2fbyqs>Our core values</h3> <ul class="values" data-astro-cid-ta2fbyqs> ${VALUES.map((v) => renderTemplate`<li data-reveal data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>${v.t}</h3> <p data-astro-cid-ta2fbyqs>${v.d}</p> </li>`)} </ul> </div> </section>  <section class="section lead-section" aria-labelledby="leadership-h" id="leadership" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>Our Leadership</span> <h2 id="leadership-h" data-astro-cid-ta2fbyqs>Board of Directors &amp; Executive Management</h2> <p class="lede" data-astro-cid-ta2fbyqs>Virnobyte Private Limited is led by its Board of Directors and Executive Management team, with a shared commitment to building a reliable, customer-focused technology organisation.</p> </div> <h3 class="lead-group-title" data-reveal data-astro-cid-ta2fbyqs>Board of Directors</h3> <ul class="leaders" data-astro-cid-ta2fbyqs> ${BOARD_OF_DIRECTORS.map((l, idx) => renderTemplate`<li class="leader"${addAttribute(`vision-${l.slug}`, "id")} data-reveal${addAttribute(`--stagger:${idx}`, "style")} data-astro-cid-ta2fbyqs> <div class="leader-body" data-astro-cid-ta2fbyqs> <div class="leader-head-row" data-astro-cid-ta2fbyqs> <span class="leader-monogram" aria-hidden="true" data-astro-cid-ta2fbyqs>${l.initials}</span> <div class="leader-meta" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>${l.name}</h3> <p class="leader-role" data-astro-cid-ta2fbyqs>${l.role}</p> </div> </div> <blockquote class="leader-vision" data-astro-cid-ta2fbyqs> <p class="leader-quote" data-astro-cid-ta2fbyqs>“${l.vision[0]}”</p> ${l.vision.length > 1 && renderTemplate`<div class="leader-more" data-vision-panel data-astro-cid-ta2fbyqs> <div class="leader-more-inner" data-astro-cid-ta2fbyqs> ${l.vision.slice(1).map((para) => renderTemplate`<p data-astro-cid-ta2fbyqs>${para}</p>`)} <footer class="leader-sign" data-astro-cid-ta2fbyqs>— ${l.name}, ${l.role}, ${co.legalName}</footer> </div> </div>`} </blockquote> ${l.vision.length > 1 && renderTemplate`<button type="button" class="leader-toggle" data-vision-toggle aria-expanded="false" data-astro-cid-ta2fbyqs> <span data-astro-cid-ta2fbyqs>Read full vision</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-astro-cid-ta2fbyqs> <polyline points="6 9 12 15 18 9" data-astro-cid-ta2fbyqs></polyline> </svg> </button>`} </div> </li>`)} </ul> <h3 class="lead-group-title" style="margin-top:34px" data-reveal data-astro-cid-ta2fbyqs>Executive Management</h3> <ul class="leaders leaders--exec" data-astro-cid-ta2fbyqs> ${EXECUTIVE_MANAGEMENT.map((l, idx) => renderTemplate`<li class="leader"${addAttribute(`vision-${l.slug}`, "id")} data-reveal${addAttribute(`--stagger:${idx}`, "style")} data-astro-cid-ta2fbyqs> <div class="leader-body" data-astro-cid-ta2fbyqs> <div class="leader-head-row" data-astro-cid-ta2fbyqs> <span class="leader-monogram" aria-hidden="true" data-astro-cid-ta2fbyqs>${l.initials}</span> <div class="leader-meta" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>${l.name}</h3> <p class="leader-role" data-astro-cid-ta2fbyqs>${l.role}</p> </div> </div> <blockquote class="leader-vision" data-astro-cid-ta2fbyqs> <p class="leader-quote" data-astro-cid-ta2fbyqs>“${l.vision[0]}”</p> ${l.vision.length > 1 && renderTemplate`<div class="leader-more" data-vision-panel data-astro-cid-ta2fbyqs> <div class="leader-more-inner" data-astro-cid-ta2fbyqs> ${l.vision.slice(1).map((para) => renderTemplate`<p data-astro-cid-ta2fbyqs>${para}</p>`)} <footer class="leader-sign" data-astro-cid-ta2fbyqs>— ${l.name}, ${l.role}, ${co.legalName}</footer> </div> </div>`} </blockquote> ${l.vision.length > 1 && renderTemplate`<button type="button" class="leader-toggle" data-vision-toggle aria-expanded="false" data-astro-cid-ta2fbyqs> <span data-astro-cid-ta2fbyqs>Read full vision</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-astro-cid-ta2fbyqs> <polyline points="6 9 12 15 18 9" data-astro-cid-ta2fbyqs></polyline> </svg> </button>`} </div> </li>`)} </ul> </div> </section>  <section class="section vb-purple-band" id="partner" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="vb-kicker" data-astro-cid-ta2fbyqs>06 / Partner With Virnobyte</span> <h2 data-astro-cid-ta2fbyqs>Partner with Virnobyte</h2> <p class="lede" data-astro-cid-ta2fbyqs>
Whether you are establishing a new office, upgrading existing IT infrastructure, searching for a reliable AMC service provider
          or planning bulk hardware procurement, Virnobyte is ready to understand your requirements and assist you.
</p> </div> <div class="vb-partner-grid" data-reveal data-astro-cid-ta2fbyqs> <div class="vb-partner-card" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>Request a corporate quotation</h3> <p class="vb-partner-num" data-astro-cid-ta2fbyqs>+91 86698 83332</p> <div class="vb-partner-actions" data-astro-cid-ta2fbyqs> <a class="btn" href="tel:+918669883332" data-astro-cid-ta2fbyqs>Call</a> <a class="btn btn--ghost" href="https://wa.me/918669883332" target="_blank" rel="noopener" data-astro-cid-ta2fbyqs>WhatsApp</a> </div> </div> <div class="vb-partner-card" data-astro-cid-ta2fbyqs> <h3 data-astro-cid-ta2fbyqs>Contact our sales team</h3> <p class="vb-partner-num" data-astro-cid-ta2fbyqs>+91 96046 51954</p> <div class="vb-partner-actions" data-astro-cid-ta2fbyqs> <a class="btn" href="tel:+919604651954" data-astro-cid-ta2fbyqs>Call</a> <a class="btn btn--ghost" href="https://wa.me/919604651954" target="_blank" rel="noopener" data-astro-cid-ta2fbyqs>WhatsApp</a> </div> </div> </div> </div> </section>  <section class="section" aria-labelledby="profile-h" id="company-profile" data-astro-cid-ta2fbyqs> <div class="wrap profile" data-astro-cid-ta2fbyqs> <div class="section-head" data-reveal data-astro-cid-ta2fbyqs> <span class="eyebrow" data-astro-cid-ta2fbyqs>Company profile</span> <h2 id="profile-h" data-astro-cid-ta2fbyqs>${co.legalName} at a glance</h2> <p class="lede" data-astro-cid-ta2fbyqs>
Registered with the Ministry of Corporate Affairs, GST-registered, MSME (Udyam) registered and recognised under Startup India.
          These are the details printed on our tax invoices.
</p> </div> <dl class="profile-grid" data-reveal data-astro-cid-ta2fbyqs> ${PROFILE.map((r) => renderTemplate`<div${addAttribute(["profile-row", { wide: r.wide }], "class:list")} data-astro-cid-ta2fbyqs> <dt data-astro-cid-ta2fbyqs>${r.k}</dt> <dd data-astro-cid-ta2fbyqs>${r.v}</dd> </div>`)} </dl> </div> </section>  <section class="section cert-section" id="certificates" data-astro-cid-ta2fbyqs> <div class="wrap" data-astro-cid-ta2fbyqs> <div class="section-head cert-head" data-reveal data-astro-cid-ta2fbyqs> <div class="cert-eyebrow-wrap" data-astro-cid-ta2fbyqs> <span class="cert-pill" data-astro-cid-ta2fbyqs>Official Accreditations</span> <span class="cert-sub-pill" data-astro-cid-ta2fbyqs>Quality You Can Trust</span> </div> <h2 data-astro-cid-ta2fbyqs>Government Registrations & Corporate Certificates</h2> <p class="lede" data-astro-cid-ta2fbyqs>
Virnobyte Private Limited is an incorporated, government-certified IT company. Every document below reflects our statutory compliance,
          tax registration, and formal recognition under Indian regulatory bodies.
</p> </div> <div class="cert-grid" data-astro-cid-ta2fbyqs> ${CERTIFICATES.map((cert, index) => renderTemplate`<article class="cert-card" data-reveal${addAttribute(index, "data-cert-index")} data-astro-cid-ta2fbyqs> <div class="cert-thumb-container" data-astro-cid-ta2fbyqs> <img${addAttribute(cert.image, "src")}${addAttribute(`${cert.title} - ${cert.authority}`, "alt")} class="cert-thumbnail" loading="lazy" width="600" height="850" data-astro-cid-ta2fbyqs> <div class="cert-overlay" data-astro-cid-ta2fbyqs> <button type="button" class="cert-trigger-btn"${addAttribute(index, "data-open-cert")}${addAttribute(`Enlarge ${cert.title}`, "aria-label")} data-astro-cid-ta2fbyqs> <span class="cert-icon-circle" data-astro-cid-ta2fbyqs> <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <circle cx="11" cy="11" r="8" data-astro-cid-ta2fbyqs></circle> <line x1="21" y1="21" x2="16.65" y2="16.65" data-astro-cid-ta2fbyqs></line> <line x1="11" y1="8" x2="11" y2="14" data-astro-cid-ta2fbyqs></line> <line x1="8" y1="11" x2="14" y2="11" data-astro-cid-ta2fbyqs></line> </svg> </span> <span class="cert-trigger-text" data-astro-cid-ta2fbyqs>Click to Inspect Document</span> </button> </div> <span class="cert-card-badge" data-astro-cid-ta2fbyqs>${cert.badge}</span> </div> <div class="cert-details" data-astro-cid-ta2fbyqs> <div class="cert-auth-row" data-astro-cid-ta2fbyqs> <span class="cert-authority" data-astro-cid-ta2fbyqs>${cert.authority}</span> <span class="cert-date" data-astro-cid-ta2fbyqs>${cert.date}</span> </div> <h3 class="cert-name" data-astro-cid-ta2fbyqs>${cert.title}</h3> <div class="cert-id-tag" data-astro-cid-ta2fbyqs> <span class="cert-id-label" data-astro-cid-ta2fbyqs>${cert.regLabel}:</span> <code class="cert-id-value" data-astro-cid-ta2fbyqs>${cert.regNumber}</code> </div> <p class="cert-summary" data-astro-cid-ta2fbyqs>${cert.description}</p> <div class="cert-card-footer" data-astro-cid-ta2fbyqs> <span class="cert-validity-status" data-astro-cid-ta2fbyqs> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <polyline points="20 6 9 17 4 12" data-astro-cid-ta2fbyqs></polyline> </svg> ${cert.validity} </span> <button type="button" class="cert-link-btn"${addAttribute(index, "data-open-cert")} data-astro-cid-ta2fbyqs>
Full View ↗
</button> </div> </div> </article>`)} </div> </div> </section>  <dialog id="cert-dialog" class="cert-dialog" aria-label="Certificate Full View" data-astro-cid-ta2fbyqs> <div class="cert-dialog-backdrop" data-close-cert data-astro-cid-ta2fbyqs></div> <div class="cert-dialog-window" data-astro-cid-ta2fbyqs> <header class="cert-dialog-top" data-astro-cid-ta2fbyqs> <div class="cert-dialog-meta" data-astro-cid-ta2fbyqs> <span id="modal-authority" class="cert-modal-eyebrow" data-astro-cid-ta2fbyqs></span> <h3 id="modal-title" class="cert-modal-title" data-astro-cid-ta2fbyqs></h3> <p id="modal-details" class="cert-modal-sub" data-astro-cid-ta2fbyqs></p> </div> <div class="cert-dialog-btns" data-astro-cid-ta2fbyqs> <a id="modal-download" href="#" target="_blank" class="cert-modal-btn cert-modal-btn--secondary" title="Open high resolution image in new tab" data-astro-cid-ta2fbyqs> <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" data-astro-cid-ta2fbyqs></path> <polyline points="15 3 21 3 21 9" data-astro-cid-ta2fbyqs></polyline> <line x1="10" y1="14" x2="21" y2="3" data-astro-cid-ta2fbyqs></line> </svg> <span data-astro-cid-ta2fbyqs>High-Res</span> </a> <button type="button" class="cert-modal-btn cert-modal-btn--close" data-close-cert aria-label="Close preview" data-astro-cid-ta2fbyqs> <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <line x1="18" y1="6" x2="6" y2="18" data-astro-cid-ta2fbyqs></line> <line x1="6" y1="6" x2="18" y2="18" data-astro-cid-ta2fbyqs></line> </svg> </button> </div> </header> <div class="cert-dialog-stage" data-astro-cid-ta2fbyqs> <button type="button" class="cert-nav-arrow cert-nav-arrow--prev" id="cert-prev" aria-label="Previous certificate" data-astro-cid-ta2fbyqs> <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <polyline points="15 18 9 12 15 6" data-astro-cid-ta2fbyqs></polyline> </svg> </button> <div class="cert-dialog-img-holder" data-astro-cid-ta2fbyqs> <img id="modal-img" src="" alt="Certificate Document" class="cert-modal-image" data-astro-cid-ta2fbyqs> </div> <button type="button" class="cert-nav-arrow cert-nav-arrow--next" id="cert-next" aria-label="Next certificate" data-astro-cid-ta2fbyqs> <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-ta2fbyqs> <polyline points="9 18 15 12 9 6" data-astro-cid-ta2fbyqs></polyline> </svg> </button> </div> <footer class="cert-dialog-bottom" data-astro-cid-ta2fbyqs> <span id="modal-counter" class="cert-modal-counter" data-astro-cid-ta2fbyqs>1 of 6</span> <span class="cert-modal-hint" data-astro-cid-ta2fbyqs>Use Left/Right arrows to navigate · Press Esc to close</span> </footer> </div> </dialog> <section class="section" data-astro-cid-ta2fbyqs> <div class="wrap split" data-astro-cid-ta2fbyqs> <div class="stack" data-reveal data-astro-cid-ta2fbyqs> <span class="eyebrow" data-astro-cid-ta2fbyqs>Technology and services</span> <h2 data-astro-cid-ta2fbyqs>What our team handles</h2> <p class="lede" data-astro-cid-ta2fbyqs>Repairs, installations and ongoing support across ${svc.length} service areas:</p> <ul class="svc-list" data-astro-cid-ta2fbyqs> ${svc.map((x) => renderTemplate`<li data-astro-cid-ta2fbyqs><a${addAttribute(`/services/${x.slug}`, "href")} data-astro-cid-ta2fbyqs>${x.name}</a></li>`)} </ul> </div> <div class="stack" data-reveal data-astro-cid-ta2fbyqs> <span class="eyebrow" data-astro-cid-ta2fbyqs>Service coverage</span> <h2 data-astro-cid-ta2fbyqs>Where we work</h2> <p data-astro-cid-ta2fbyqs>
Walk-in repairs are handled at our ${c.locality} workshop. Our technicians visit homes, shops and offices across ${c.city}
and Pune for on-site repairs, installations, networking and AMC visits.
</p> <ul class="ticks" data-astro-cid-ta2fbyqs> ${s.business.serviceAreas.map((a) => renderTemplate`<li data-astro-cid-ta2fbyqs>${a}</li>`)} </ul> ${renderComponent($$result, "Photo", $$Photo, {
		"image": "virnobyte-wifi-router-setup",
		"alt": "Wi-Fi router connected with a network cable during an installation",
		"sizes": "(min-width: 1024px) 45vw, 100vw",
		"class": "cov-img",
		"data-astro-cid-ta2fbyqs": true
	})} </div> </div> </section> ${renderComponent($$result, "CtaBand", $$CtaBand, { "data-astro-cid-ta2fbyqs": true })} ` })} <script>(function(){${defineScriptVars({ CERTIFICATES })}
  const dialog = document.getElementById('cert-dialog');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalAuthority = document.getElementById('modal-authority');
  const modalDetails = document.getElementById('modal-details');
  const modalDownload = document.getElementById('modal-download');
  const modalCounter = document.getElementById('modal-counter');
  const prevBtn = document.getElementById('cert-prev');
  const nextBtn = document.getElementById('cert-next');

  let activeIndex = 0;

  function loadCert(idx) {
    activeIndex = (idx + CERTIFICATES.length) % CERTIFICATES.length;
    const cert = CERTIFICATES[activeIndex];
    if (!cert) return;

    modalImg.src = cert.image;
    modalImg.alt = \`\${cert.title} - \${cert.authority}\`;
    modalTitle.textContent = cert.title;
    modalAuthority.textContent = \`\${cert.authority} • \${cert.subtitle}\`;
    modalDetails.textContent = \`\${cert.regLabel}: \${cert.regNumber}  |  \${cert.validity}\`;
    modalDownload.href = cert.image;
    modalCounter.textContent = \`\${activeIndex + 1} of \${CERTIFICATES.length}\`;

    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.body.style.overflow = 'hidden';
    }
  }

  function dismissModal() {
    if (dialog) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      document.body.style.overflow = '';
    }
  }

  document.querySelectorAll('[data-open-cert]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = parseInt(btn.getAttribute('data-open-cert'), 10);
      loadCert(isNaN(idx) ? 0 : idx);
    });
  });

  document.querySelectorAll('[data-close-cert]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      dismissModal();
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => loadCert(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => loadCert(activeIndex + 1));

  window.addEventListener('keydown', (e) => {
    if (!dialog || !dialog.open) return;
    if (e.key === 'Escape') dismissModal();
    if (e.key === 'ArrowLeft') loadCert(activeIndex - 1);
    if (e.key === 'ArrowRight') loadCert(activeIndex + 1);
  });
})();<\/script>${renderScript($$result, "C:/Programming section/virnobyte/src/pages/about.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/about.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/about.astro";
var $$url = "/about.html";
//#endregion
//#region \0virtual:astro:page:src/pages/about@_@astro
var page = () => about_exports;
//#endregion
export { page };
