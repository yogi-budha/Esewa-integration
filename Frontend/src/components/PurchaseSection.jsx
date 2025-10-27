import React, { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import axios from "axios"






const PurchaseSection = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      // Fetch data when component loads
      axios
        .get("http://localhost:3001/get-items")
        .then((response) => {
          console.log("✅ Data from backend:", response.data.cources);
          setCourses(response.data.cources); // Save data in state
        })
        .catch((error) => {
          console.error("❌ Error fetching data:", error);
        })
        .finally(() => {
          setLoading(false);
        });
    }, []);
  
    if (loading) return <p className="text-center mt-4">Loading courses...</p>;
  
  return (
    <section className="py-10 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
          🎓 Purchase a Course
        </h2>
        <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-6">
          {courses.map((course) => (
            <CourseCard key={course?._id}  name={course?.name} price={course?.price} description = {course?.discription} _id = {course?._id}/>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PurchaseSection;
