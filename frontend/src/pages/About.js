import React from 'react';

function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-8">About Jobify</h1>
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-md p-8">
          <p className="text-lg text-gray-700 mb-4">
            Jobify is your ultimate career partner...
          </p>
          {/* Add your content here */}
        </div>
      </div>
    </div>
  );
}

export default About;