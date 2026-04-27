"use client";
import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  User,
  Send,
  ChevronDown,
} from "lucide-react";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' or 'error'
  const [submitMessage, setSubmitMessage] = useState("");
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {


    e.preventDefault();

    // Reset status
    setSubmitStatus(null);
    setSubmitMessage("");

    // Validate form
    if (!validateForm()) {
      setSubmitStatus("error");
      setSubmitMessage("Please fill in all required fields correctly.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit via frontend API proxy to avoid serverless filesystem issues
      const response = await fetch(`/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus("success");
        setSubmitMessage(
          data.messageText ||
          "Thank you for contacting us! We will get back to you soon.",
        );

        // Reset form
        setFormData({
          name: "",
          email: "",
          phone: "",
          service: "",
          subject: "",
          message: "",
        });
        setErrors({});

        // Auto-hide success message after 5 seconds
        setTimeout(() => {
          setSubmitStatus(null);
          setSubmitMessage("");
        }, 5000);
      } else {
        setSubmitStatus("error");
        setSubmitMessage(
          data.message || "Failed to send message. Please try again.",
        );
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitStatus("error");
      setSubmitMessage("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-14 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1500px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Left Column - Contact Information */}
          <div className="relative order-2 lg:order-1">
            <div className="bg-[#f7f2e2] rounded-[40px] sm:rounded-[60px] md:rounded-[80px] p-6 sm:p-10 md:p-16 relative overflow-hidden h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent"></div>
              <div className="relative z-10">
                <div className="mb-6 sm:mb-8">
                  <h2 className="text-black font-extrabold leading-tight text-3xl sm:text-4xl md:text-5xl uppercase font-barlow pb-2 text-center lg:text-left">
                    CONTACT <span className="text-red-500">INFORMATION</span>
                  </h2>
                  <p className="text-[#6c6c6c] font-inter text-base sm:text-md leading-relaxed text-center lg:text-left">
                    Relax and enjoy your food in our cozy restaurant, or take it
                    to-go. Great taste, great service – every visit is a
                    flavorful experience worth coming back for.
                  </p>
                </div>

                <div className="space-y-5 sm:space-y-8">
                  {/* Address */}
                  <div className="w-full max-w-2xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 bg-white rounded-2xl sm:rounded-full px-5 sm:px-8 py-5 shadow-md hover:shadow-lg transition-shadow duration-300 group">
                      {/* Icon Section */}
                      <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-red-500 rounded-full flex items-center justify-center shadow-lg group-hover:bg-red-600 transition-colors duration-300">
                        <MapPin className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>

                      {/* Text Section */}
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1">
                          Address
                        </h3>
                        <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
                          315 Central Avenue , Albany, NY, United States, New York
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="w-full max-w-2xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 bg-white rounded-2xl sm:rounded-full px-5 sm:px-8 py-5 shadow-md hover:shadow-lg transition-shadow duration-300 group">
                      {/* Icon Section */}
                      <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg group-hover:bg-green-600 transition-colors duration-300">
                        <Phone className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>

                      {/* Text Section */}
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1">
                          Contact Info
                        </h3>
                        <div className="text-gray-600 text-base sm:text-lg leading-relaxed">
                          <p>
                            Landline:{" "}
                            <span className="font-medium"> 518-907-4001</span>
                          </p>
                          <p>
                            Mobile:{" "}
                            <span className="font-medium"> 838-207-7052</span>
                          </p>
                          <p>
                            Email:{" "}
                            <a
                              href="mailto:info@gulshancafeny.com"
                              className="text-green-600 hover:underline font-medium"
                            >
                              info@gulshancafeny.com
                            </a>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Opening Hours */}

                  <div className="w-full max-w-2xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 bg-white rounded-2xl sm:rounded-full px-5 sm:px-8 py-5 shadow-md hover:shadow-lg transition-shadow duration-300">
                      {/* Icon Section */}
                      <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-orange-500 rounded-full flex items-center justify-center shadow-lg group-hover:bg-orange-600 transition-colors duration-300">
                        <Clock className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>

                      {/* Text Section */}
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1">
                          Opening Hours
                        </h3>
                        <div className="text-gray-600 text-base sm:text-lg leading-relaxed">
                          <p>
                            Mon - Fri: <span className="font-medium">8:00 AM - 12:00 AM</span>
                          </p>
                          <p>
                            Saturday: <span className="font-medium">8:00 AM - 12:00 AM</span>
                          </p>
                          <p>
                            Sunday: <span className="font-medium">8:00 AM - 12:00 AM</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Contact Form */}
          <div className="order-1 lg:order-2">
            <div className="bg-white rounded-3xl p-3md:p-10 relative overflow-hidden h-full">
              <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent"></div>
              <div className="relative z-10 h-full flex flex-col">
                <div className="mb-6 sm:mb-8 text-center lg:text-left">
                  <h2 className="text-black font-extrabold leading-tight text-3xl sm:text-4xl md:text-5xl uppercase font-barlow mb-2">
                    Get In Touch!
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                  {/* Success/Error Message */}
                  {submitStatus && (
                    <div
                      className={`mb-6 p-4 rounded-2xl shadow-md animate-fadeIn ${submitStatus === "success" ? "bg-green-50 text-green-900 border-2 border-green-300" : "bg-red-50 text-red-900 border-2 border-red-300"}`}
                    >
                      <div className="flex items-start gap-3">
                        {submitStatus === "success" ? (
                          <svg
                            className="w-6 h-6 flex-shrink-0 mt-0.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-6 h-6 flex-shrink-0 mt-0.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                        <span className="text-sm font-semibold leading-relaxed">
                          {submitMessage}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 space-y-5 sm:space-y-6">
                    {/* Name and Email Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Your Name *"
                          className={`w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#f7f2e2] rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg text-gray-900 placeholder-gray-600 font-medium ${errors.name ? "ring-2 ring-red-500" : ""}`}
                          disabled={isSubmitting}
                        />
                        <User className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        {errors.name && (
                          <p className="text-red-600 text-sm mt-2 ml-4 font-semibold flex items-center gap-1">
                            <span className="inline-block w-1 h-1 bg-red-600 rounded-full"></span>
                            {errors.name}
                          </p>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Your Email *"
                          className={`w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#f7f2e2] rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg text-gray-900 placeholder-gray-600 font-medium ${errors.email ? "ring-2 ring-red-500" : ""}`}
                          disabled={isSubmitting}
                        />
                        <Mail className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        {errors.email && (
                          <p className="text-red-600 text-sm mt-2 ml-4 font-semibold flex items-center gap-1">
                            <span className="inline-block w-1 h-1 bg-red-600 rounded-full"></span>
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Phone and Service Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="Phone Number (Optional)"
                          className="w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#f7f2e2] rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg text-gray-900 placeholder-gray-600 font-medium"
                          disabled={isSubmitting}
                        />
                        <Phone className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      </div>
                      <div className="relative">
                        <select
                          name="service"
                          value={formData.service}
                          onChange={handleInputChange}
                          className={`w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#f7f2e2] rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg appearance-none cursor-pointer font-medium ${formData.service ? "text-gray-900" : "text-gray-600"}`}
                          disabled={isSubmitting}
                        >
                          <option value="">Select Service (Optional)</option>
                          <option value="dine-in">Dine In</option>
                          <option value="takeout">Takeout</option>
                          <option value="delivery">Delivery</option>
                          <option value="catering">Catering</option>
                          <option value="reservation">Reservation</option>
                          <option value="feedback">Feedback</option>
                          <option value="other">Other</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                      </div>
                    </div>

                    {/* Subject */}
                    <div className="relative">
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="Subject (Optional)"
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 bg-[#f7f2e2] rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg text-gray-900 placeholder-gray-600 font-medium"
                        disabled={isSubmitting}
                      />
                    </div>

                    {/* Message */}
                    <div className="relative">
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Write Message... *"
                        rows="8"
                        className={`w-full px-5 sm:px-6 py-4 bg-[#f7f2e2] rounded-2xl sm:rounded-3xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 text-base sm:text-lg text-gray-900 placeholder-gray-600 resize-none font-medium ${errors.message ? "ring-2 ring-red-500" : ""}`}
                        disabled={isSubmitting}
                      ></textarea>
                      <Send className="absolute right-4 top-5 w-5 h-5 text-gray-500" />
                      {errors.message && (
                        <p className="text-red-600 text-sm mt-2 ml-4 font-semibold flex items-center gap-1">
                          <span className="inline-block w-1 h-1 bg-red-600 rounded-full"></span>
                          {errors.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="mt-6 sm:mt-8 text-center lg:text-left">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full sm:w-auto px-6 sm:px-8 py-4 bg-black text-white text-base sm:text-lg font-semibold rounded-full hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {isSubmitting ? (
                        <>
                          <svg
                            className="animate-spin h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          SENDING...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          SEND MESSAGE NOW
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 sm:bottom-8 right-6 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-300 transform hover:scale-110 active:scale-95 z-50"
      >
        <svg
          className="w-5 h-5 sm:w-6 sm:h-6 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 15l7-7 7 7"
          />
        </svg>
      </button>
    </div>
  );
};

export default ContactForm;
