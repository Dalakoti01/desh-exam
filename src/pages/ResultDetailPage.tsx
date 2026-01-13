import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, CheckSquare, ExternalLink, ChevronLeft, Share2, Download } from 'lucide-react';
import { mockResults } from '../data/mockData';

const ResultDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const foundResult = mockResults.find(r => r.id === id);
    setResult(foundResult || null);
    setLoading(false);
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: result?.examName,
        text: `Check out this result: ${result?.examName} - ${result?.resultType}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-2 text-neutral-600">Loading result details...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="card p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Result Not Found</h2>
          <p className="text-neutral-600 mb-6">The result you're looking for doesn't exist or has been removed.</p>
          <Link to="/results" className="btn btn-primary">
            Browse All Results
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link to="/results" className="text-neutral-600 hover:text-primary flex items-center text-sm">
          <ChevronLeft size={16} className="mr-1" /> Back to Results
        </Link>
      </div>
      
      <div className="card mb-6">
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-neutral-900 mr-3">
                  {result.examName}
                </h1>
                {result.isNew && (
                  <span className="bg-accent-light text-accent px-2 py-1 text-xs font-medium rounded">
                    New
                  </span>
                )}
              </div>
              <p className="text-lg text-neutral-700">{result.organization}</p>
            </div>
            
            <button
              onClick={handleShare}
              className="btn btn-share text-sm"
              aria-label="Share result"
            >
              <Share2 size={16} className="mr-2" /> Share
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-center">
              <CheckSquare size={20} className="mr-3 text-primary" />
              <div>
                <p className="text-sm text-neutral-500">Result Type</p>
                <p className="font-medium">{result.resultType}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Calendar size={20} className="mr-3 text-primary" />
              <div>
                <p className="text-sm text-neutral-500">Result Date</p>
                <p className="font-medium">{result.resultDate}</p>
              </div>
            </div>
            {result.totalPosts && (
              <div className="flex items-center">
                <Clock size={20} className="mr-3 text-primary" />
                <div>
                  <p className="text-sm text-neutral-500">Total Posts</p>
                  <p className="font-medium">{result.totalPosts}</p>
                </div>
              </div>
            )}
          </div>

          {/* Category */}
          {result.category && (
            <div className="border-t border-neutral-200 pt-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Category</h2>
              <div className="bg-neutral-50 p-4 rounded-lg">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {result.category}
                </span>
              </div>
            </div>
          )}

          {/* Important Information */}
          <div className="border-t border-neutral-200 pt-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Important Information</h2>
            <div className="bg-neutral-50 p-4 rounded-lg">
              <ul className="list-disc list-inside space-y-2 text-sm text-neutral-700">
                <li>Check your result using your registration number or roll number.</li>
                <li>Download and save a copy of your result for future reference.</li>
                <li>Verify all details mentioned in the result carefully.</li>
                <li>In case of any discrepancy, contact the examination authority immediately.</li>
                <li>Keep your result safe as it may be required during document verification.</li>
              </ul>
            </div>
          </div>

          {/* Important Links */}
          <div className="border-t border-neutral-200 pt-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Important Links</h2>
            <div className="space-y-3">
              {result.downloadLink && (
                <a 
                  href={result.downloadLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-neutral-50 p-3 rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  <span className="font-medium flex items-center">
                    <Download size={16} className="mr-2" /> Download Result
                  </span>
                  <ExternalLink size={16} className="text-primary" />
                </a>
              )}
            </div>
          </div>
          
          <div className="border-t border-neutral-200 pt-6">
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
              {result.downloadLink && (
                <a 
                  href={result.downloadLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-primary w-full sm:w-auto flex-1"
                >
                  Download Result <Download size={16} className="ml-2" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center mt-8">
        <p className="text-neutral-600 mb-3">
          Looking for more results? Browse all exam results.
        </p>
        <Link to="/results" className="btn btn-primary">
          Explore More Results
        </Link>
      </div>
    </div>
  );
};

export default ResultDetailPage;

