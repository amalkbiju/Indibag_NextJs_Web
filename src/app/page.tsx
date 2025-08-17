"use client";

import { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { useRouter } from "next/navigation";
export default function HomePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    budget: "",
    timeline: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [visibleSections, setVisibleSections] = useState(new Set());
  const threeCanvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Mouse tracking for parallax effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set([...prev, entry.target.id]));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll("section[id]");
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // Enhanced Three.js setup
  useEffect(() => {
    if (!threeCanvasRef.current) return;

    const canvas = threeCanvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      rect.width / rect.height,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });

    renderer.setSize(rect.width, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create floating geometric shapes
    const geometries = [
      new THREE.SphereGeometry(2, 32, 32),
      new THREE.BoxGeometry(3, 3, 3),
      new THREE.OctahedronGeometry(2.5),
    ];

    const materials = [
      new THREE.MeshBasicMaterial({
        color: 0x007aff,
        transparent: true,
        opacity: 0.6,
        wireframe: true,
      }),
      new THREE.MeshBasicMaterial({
        color: 0x5856d6,
        transparent: true,
        opacity: 0.4,
        wireframe: true,
      }),
      new THREE.MeshBasicMaterial({
        color: 0xff3b30,
        transparent: true,
        opacity: 0.5,
        wireframe: true,
      }),
    ];

    const meshes: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const geometry = geometries[i % geometries.length];
      const material = materials[i % materials.length];
      const mesh = new THREE.Mesh(geometry, material);

      mesh.position.set(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
      );

      scene.add(mesh);
      meshes.push(mesh);
    }

    camera.position.z = 50;

    sceneRef.current = scene;
    rendererRef.current = renderer;

    const animate = () => {
      requestAnimationFrame(animate);

      meshes.forEach((mesh, index) => {
        mesh.rotation.x += 0.01 * (index + 1);
        mesh.rotation.y += 0.01 * (index + 1);
        mesh.position.x += Math.sin(Date.now() * 0.001 + index) * 0.02;
        mesh.position.y += Math.cos(Date.now() * 0.001 + index) * 0.02;
      });

      // Mouse parallax effect
      camera.position.x = mousePosition.x * 5;
      camera.position.y = mousePosition.y * 5;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas || !camera || !renderer) return;
      const rect = canvas.getBoundingClientRect();
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [mousePosition]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const subject = encodeURIComponent(
      `🚀 New Project Inquiry from ${formData.name} - ${formData.service}`
    );
    const body = encodeURIComponent(`
🔥 NEW PROJECT INQUIRY - EMRYS TEC 🔥

👤 CLIENT DETAILS:
Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone || "Not provided"}
Company: ${formData.company || "Not provided"}

💼 PROJECT DETAILS:
Service: ${formData.service}
Budget: ${formData.budget || "Not specified"}
Timeline: ${formData.timeline || "Not specified"}

📝 PROJECT DESCRIPTION:
${formData.message}

---
This inquiry was submitted through EmrysTec.com
    `);

    setTimeout(() => {
      window.location.href = `mailto:contact@emrystec.com?subject=${subject}&body=${body}`;
      setIsSubmitting(false);
      alert(
        "🎉 Thank you for your inquiry! Your email client should open with a pre-filled message."
      );
      setFormData({
        name: "",
        email: "",
        phone: "",
        company: "",
        service: "",
        budget: "",
        timeline: "",
        message: "",
      });
    }, 1000);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      {/* Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-out ${
          isScrolled
            ? "bg-white/80 backdrop-blur-xl shadow-2xl border-b border-gray-100"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent transform hover:scale-105 transition-transform duration-300">
            Emrys Tec
          </div>
          <div className="hidden md:flex space-x-10">
            {["Home", "Services", "Portfolio", "Contact"].map((item) => {
              const sectionId = item.toLowerCase();

              return (
                <button
                  key={item}
                  onClick={() => {
                    console.log("Section ID:", sectionId);
                    if (sectionId === "portfolio") {
                      router.push("/about");
                    } else {
                      scrollToSection(sectionId);
                    }
                  }}
                  className="relative text-gray-700 hover:text-gray-900 transition-all duration-300 font-medium group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-900 transition-all duration-300 group-hover:w-full"></span>
                </button>
              );
            })}
          </div>
          <div className="md:hidden">
            <button className="text-gray-900 hover:scale-110 transition-transform duration-200">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="relative h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100"
      >
        <canvas
          ref={threeCanvasRef}
          className="absolute top-0 left-0 w-full h-full opacity-60"
        />

        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-gray-400 rounded-full opacity-30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${
                  Math.random() * 6 + 4
                }s ease-in-out infinite`,
                animationDelay: `${Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center max-w-6xl px-8">
          <div
            className="transform transition-all duration-1000 ease-out"
            style={{
              transform: `translateY(${mousePosition.y * 10}px)`,
            }}
          >
            <h1 className="text-6xl md:text-8xl font-thin mb-8 text-gray-900 tracking-tight">
              <span className="block mb-4 animate-fade-in-up">Emrys</span>
              <span className="block font-light text-gray-600 animate-fade-in-up animation-delay-200">
                Tec
              </span>
            </h1>
            <p className="text-2xl md:text-3xl mb-6 text-gray-700 font-light tracking-wide animate-fade-in-up animation-delay-400">
              Think Different. Build Better.
            </p>
            <p className="text-lg mb-12 text-gray-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-600">
              We craft exceptional digital experiences that transform businesses
              and delight users through innovative technology and thoughtful
              design.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-in-up animation-delay-800">
              <button
                onClick={() => scrollToSection("contact")}
                className="group px-10 py-4 bg-gray-900 text-white rounded-full font-medium text-lg hover:bg-gray-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-2xl relative overflow-hidden"
              >
                <span className="relative z-10">Get Started</span>
                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
              <button
                onClick={() => scrollToSection("portfolio")}
                className="px-10 py-4 border-2 border-gray-300 text-gray-700 rounded-full font-medium text-lg hover:border-gray-900 hover:text-gray-900 transition-all duration-300 hover:scale-105"
              >
                View Our Work
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className={`py-24 bg-gray-900 transition-all duration-1000 ${
          visibleSections.has("stats")
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-6xl mx-auto px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "150+", label: "Projects Delivered", delay: "0ms" },
              { number: "98%", label: "Client Satisfaction", delay: "100ms" },
              { number: "24/7", label: "Support Available", delay: "200ms" },
              { number: "5+", label: "Years of Excellence", delay: "300ms" },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center group cursor-pointer"
                style={{ animationDelay: stat.delay }}
              >
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-500 hover:scale-105 hover:shadow-2xl">
                  <div className="text-5xl font-thin text-white mb-3 group-hover:scale-110 transition-transform duration-300">
                    {stat.number}
                  </div>
                  <div className="text-gray-300 font-light tracking-wide">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className={`py-32 bg-white transition-all duration-1000 ${
          visibleSections.has("services")
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-thin mb-6 text-gray-900 tracking-tight">
              What We Create
            </h2>
            <p className="text-xl text-gray-600 font-light max-w-3xl mx-auto leading-relaxed">
              Every project is a journey of innovation, crafted with precision
              and designed to exceed expectations.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: (
                  <svg
                    className="w-12 h-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                ),
                title: "Mobile Applications",
                description:
                  "Native iOS and Android applications that deliver seamless user experiences with cutting-edge performance and intuitive design.",
                features: [
                  "iOS & Android",
                  "Cross-platform",
                  "App Store Ready",
                  "Push Notifications",
                ],
              },
              {
                icon: (
                  <svg
                    className="w-12 h-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                ),
                title: "Web Development",
                description:
                  "Modern, responsive web applications built with the latest technologies, optimized for performance and user engagement.",
                features: [
                  "React & Next.js",
                  "Progressive Web Apps",
                  "E-commerce",
                  "Custom CMS",
                ],
              },
              {
                icon: (
                  <svg
                    className="w-12 h-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                ),
                title: "Digital Strategy",
                description:
                  "Comprehensive digital marketing strategies that drive growth, increase visibility, and build lasting customer relationships.",
                features: [
                  "SEO Optimization",
                  "Social Media",
                  "Analytics",
                  "Brand Strategy",
                ],
              },
            ].map((service, index) => (
              <div
                key={index}
                className="group cursor-pointer"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="h-full p-10 bg-gray-50 rounded-3xl hover:bg-white hover:shadow-2xl transition-all duration-700 hover:scale-105 border border-gray-100 hover:border-gray-200">
                  <div className="text-gray-700 mb-8 group-hover:text-gray-900 group-hover:scale-110 transition-all duration-300">
                    {service.icon}
                  </div>
                  <h3 className="text-2xl font-light mb-6 text-gray-900">
                    {service.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-8 font-light">
                    {service.description}
                  </p>
                  <div className="space-y-3">
                    {service.features.map((feature, idx) => (
                      <div
                        key={idx}
                        className="flex items-center text-sm text-gray-500"
                      >
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-3"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section
        id="portfolio"
        className={`py-32 bg-gray-50 transition-all duration-1000 ${
          visibleSections.has("portfolio")
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-thin mb-6 text-gray-900 tracking-tight">
              Featured Work
            </h2>
            <p className="text-xl text-gray-600 font-light max-w-3xl mx-auto">
              A showcase of our most impactful projects and the stories behind
              them.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "FinTech Revolution",
                desc: "Mobile banking reimagined",
                category: "Mobile App",
                color: "from-blue-500 to-purple-600",
              },
              {
                title: "E-Commerce Platform",
                desc: "Next-gen shopping experience",
                category: "Web App",
                color: "from-green-500 to-teal-600",
              },
              {
                title: "Healthcare Hub",
                desc: "Digital health transformation",
                category: "Full Stack",
                color: "from-red-500 to-pink-600",
              },
              {
                title: "EdTech Platform",
                desc: "Learning made interactive",
                category: "Web App",
                color: "from-yellow-500 to-orange-600",
              },
              {
                title: "Real Estate Pro",
                desc: "Property management suite",
                category: "Mobile App",
                color: "from-indigo-500 to-blue-600",
              },
              {
                title: "Restaurant Chain",
                desc: "Food delivery ecosystem",
                category: "Full Stack",
                color: "from-purple-500 to-pink-600",
              },
            ].map((project, index) => (
              <div
                key={index}
                className="group cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div
                  className={`h-80 rounded-3xl bg-gradient-to-br ${project.color} p-8 flex flex-col justify-between text-white hover:scale-105 transition-all duration-500 hover:shadow-2xl relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300"></div>
                  <div className="relative z-10">
                    <div className="text-sm font-light opacity-80 mb-2">
                      {project.category}
                    </div>
                    <h4 className="text-2xl font-light mb-3">
                      {project.title}
                    </h4>
                    <p className="text-white/90 font-light">{project.desc}</p>
                  </div>
                  <div className="relative z-10 flex items-center text-sm font-light opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    <span>View Project</span>
                    <svg
                      className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className={`py-32 bg-white transition-all duration-1000 ${
          visibleSections.has("contact")
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-4xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-thin mb-6 text-gray-900 tracking-tight">
              Let s Create Together
            </h2>
            <p className="text-xl text-gray-600 font-light">
              Ready to transform your vision into reality?
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-gray-50 rounded-3xl p-12 border border-gray-100"
          >
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Company
                  </label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                    placeholder="Your company"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Service *
                  </label>
                  <select
                    name="service"
                    value={formData.service}
                    onChange={handleInputChange}
                    required
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                  >
                    <option value="">Select a service</option>
                    <option value="mobile-app">
                      📱 Mobile App Development
                    </option>
                    <option value="web-development">💻 Web Development</option>
                    <option value="digital-strategy">
                      📈 Digital Strategy
                    </option>
                    <option value="full-package">🚀 Complete Solution</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Budget
                  </label>
                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 text-gray-900"
                  >
                    <option value="">Budget range</option>
                    <option value="10k-25k">$10,000 - $25,000</option>
                    <option value="25k-50k">$25,000 - $50,000</option>
                    <option value="50k-100k">$50,000 - $100,000</option>
                    <option value="100k-plus">$100,000+</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Project Details *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={6}
                className="w-full px-6 py-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 focus:outline-none transition-all duration-300 resize-none text-gray-900"
                placeholder="Tell us about your project vision, goals, and requirements..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-5 px-8 bg-gray-900 text-white rounded-xl font-medium text-lg hover:bg-gray-800 transform hover:scale-[1.02] transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Sending..." : "Send Project Inquiry"}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-20">
        <div className="max-w-6xl mx-auto px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <h4 className="text-3xl font-thin text-white mb-6">Emrys Tec</h4>
              <p className="text-gray-400 font-light leading-relaxed max-w-md">
                We believe in the power of exceptional design and innovative
                technology to transform businesses and create meaningful
                connections.
              </p>
            </div>
            <div>
              <h5 className="font-medium mb-6 text-white">Services</h5>
              <ul className="space-y-3 text-gray-400 font-light">
                <li className="hover:text-white transition-colors duration-200 cursor-pointer">
                  Mobile Development
                </li>
                <li className="hover:text-white transition-colors duration-200 cursor-pointer">
                  Web Development
                </li>
                <li className="hover:text-white transition-colors duration-200 cursor-pointer">
                  Digital Strategy
                </li>
                <li className="hover:text-white transition-colors duration-200 cursor-pointer">
                  UI/UX Design
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium mb-6 text-white">Contact</h5>
              <ul className="space-y-3 text-gray-400 font-light">
                <li className="hover:text-white transition-colors duration-200">
                  contact@emrystec.com
                </li>
                <li className="hover:text-white transition-colors duration-200">
                  +1 (555) 123-4567
                </li>
                <li className="hover:text-white transition-colors duration-200">
                  San Francisco, CA
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 font-light text-sm">
              © 2025 Emrys Tec. Crafted with precision and care.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a
                href="#"
                className="text-gray-500 hover:text-white transition-colors duration-200"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="text-gray-500 hover:text-white transition-colors duration-200"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                </svg>
              </a>
              <a
                href="#"
                className="text-gray-500 hover:text-white transition-colors duration-200"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
        }

        .animation-delay-600 {
          animation-delay: 0.6s;
        }

        .animation-delay-800 {
          animation-delay: 0.8s;
        }

        /* Smooth scrolling */
        html {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }

        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        /* Glassmorphism effect */
        .glass {
          background: rgba(255, 255, 255, 0.25);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.18);
        }

        /* Parallax container */
        .parallax-container {
          transform-style: preserve-3d;
        }

        /* Hover effects */
        .hover-lift {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .hover-lift:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        /* Text gradient animation */
        .gradient-text {
          background: linear-gradient(
            -45deg,
            #007aff,
            #5856d6,
            #ff3b30,
            #ff9500
          );
          background-size: 400% 400%;
          animation: gradient 15s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        /* Pulse animation for CTA buttons */
        .pulse-shadow {
          box-shadow: 0 0 0 0 rgba(0, 122, 255, 0.7);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(0, 122, 255, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 10px rgba(0, 122, 255, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(0, 122, 255, 0);
          }
        }
      `}</style>
    </div>
  );
}
