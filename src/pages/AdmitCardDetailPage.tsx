import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, FileText, ExternalLink, ChevronLeft, Share2, Download } from 'lucide-react';
import { mockAdmitCards } from '../data/mockData';

const AdmitCardDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [admitCard, setAdmitCard] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const foundCard = mockAdmitCards.find(c => c.id === id);
    setAdmitCard(foundCard || null);
    setLoading(false);
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: admitCard?.examName,
        text: `Check out this admit card: ${admitCard?.examName} - Exam Date: ${admitCard?.examDate}`,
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
        <p className="mt-2 text-neutral-600">Loading admit card details...</p>
      </div>
    );
  }

  if (!admitCard) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="card p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Admit Card Not Found</h2>
          <p className="text-neutral-600 mb-6">The admit card you're looking for doesn't exist or has been removed.</p>
          <Link to="/admit-cards" className="btn btn-primary">
            Browse All Admit Cards
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link to="/admit-cards" className="text-neutral-600 hover:text-primary flex items-center text-sm">
          <ChevronLeft size={16} className="mr-1" /> Back to Admit Cards
        </Link>
      </div>
      
      <div className="card mb-6">
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-neutral-900 mr-3">
                  {admitCard.examName}
                </h1>
                {admitCard.isNew && (
                  <span className="bg-accent-light text-accent px-2 py-1 text-xs font-medium rounded">
                    New
                  </span>
                )}
              </div>
              <p className="text-lg text-neutral-700">{admitCard.organization}</p>
            </div>
            
            <button
              onClick={handleShare}
              className="btn btn-share text-sm"
              aria-label="Share admit card"
            >
              <Share2 size={16} className="mr-2" /> Share
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-center">
              <Calendar size={20} className="mr-3 text-primary" />
              <div>
                <p className="text-sm text-neutral-500">Exam Date</p>
                <p className="font-medium">{new Date(admitCard.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Clock size={20} className="mr-3 text-primary" />
              <div>
                <p className="text-sm text-neutral-500">Admit Card Available From</p>
                <p className="font-medium">{new Date(admitCard.admitCardDate || admitCard.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            {admitCard.totalPosts && (
              <div className="flex items-center">
                <FileText size={20} className="mr-3 text-primary" />
                <div>
                  <p className="text-sm text-neutral-500">Total Posts</p>
                  <p className="font-medium">{admitCard.totalPosts}</p>
                </div>
              </div>
            )}
          </div>

          {/* Category */}
          {admitCard.category && (
            <div className="border-t border-neutral-200 pt-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Category</h2>
              <div className="bg-neutral-50 p-4 rounded-lg">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {admitCard.category}
                </span>
              </div>
            </div>
          )}

          {/* Important Instructions */}
          <div className="border-t border-neutral-200 pt-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Important Instructions</h2>
            <div className="bg-neutral-50 p-4 rounded-lg">
              <ul className="list-disc list-inside space-y-2 text-sm text-neutral-700">
                <li>Download and print your admit card well in advance of the exam date.</li>
                <li>Carry a valid photo ID (Aadhaar, PAN, Driving License, etc.) along with the admit card.</li>
                <li>Reach the examination center at least 30 minutes before the scheduled exam time.</li>
                <li>Check all details on the admit card (name, roll number, exam center, etc.) for any discrepancies.</li>
                <li>In case of any error, contact the examination authority immediately.</li>
                <li>Do not write or mark anything on the admit card except your signature.</li>
                <li>Follow all COVID-19 guidelines and safety protocols at the examination center.</li>
                <li>Keep a digital copy of your admit card on your phone as a backup.</li>
              </ul>
            </div>
          </div>

          {/* Important Links */}
          <div className="border-t border-neutral-200 pt-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Important Links</h2>
            <div className="space-y-3">
              {admitCard.downloadLink && (
                <a 
                  href={admitCard.downloadLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-neutral-50 p-3 rounded-lg hover:bg-neutral-100 transition-colors"
                >
                  <span className="font-medium flex items-center">
                    <Download size={16} className="mr-2" /> Download Admit Card
                  </span>
                  <ExternalLink size={16} className="text-primary" />
                </a>
              )}
            </div>
          </div>
          
          <div className="border-t border-neutral-200 pt-6">
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
              {admitCard.downloadLink && (
                <a 
                  href={admitCard.downloadLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-primary w-full sm:w-auto flex-1"
                >
                  Download Admit Card <Download size={16} className="ml-2" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center mt-8">
        <p className="text-neutral-600 mb-3">
          Looking for more admit cards? Browse all available admit cards.
        </p>
        <Link to="/admit-cards" className="btn btn-primary">
          Explore More Admit Cards
        </Link>
      </div>
    </div>
  );
};

export default AdmitCardDetailPage;

