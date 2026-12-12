// src/pages/SignedDocs.js
// Documents the signed-in user has signed, with view and download.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sigAPI, docAPI } from '../services/api';
import { Card, Spinner, Empty, StatusBadge, Btn, Avatar, HashDisplay } from '../components/ui';
import { CheckCircle, FileText, Download, Eye, ShieldCheck, Fingerprint } from 'lucide-react';
import { format } from 'date-fns';

export default function SignedDocs() {
  const navigate = useNavigate();
  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    sigAPI.signed()
      .then((r) => setItems(r.data))
      .catch(() => toast.error('Could not load signed documents'))
      .finally(() => setLoading(false));
  }, []);

  const download = async (doc) => {
    setDownloadingId(doc._id);
    try {
      const res = await docAPI.download(doc._id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.title.replace(/[^a-z0-9]/gi, '_')}_signed.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size={32} /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fadeIn">
      <div>
        <h1 className="text-xl font-bold text-white">Signed Documents</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          {items.length} document{items.length !== 1 ? 's' : ''} you have signed
        </p>
      </div>

      {items.length === 0 ? (
        <Empty icon={CheckCircle} title="Nothing signed yet"
          description="Documents you sign will appear here, with their signature record and a downloadable signed copy." />
      ) : (
        <div className="space-y-3">
          {items.map((req) => {
            const doc = req.docId;
            return (
              <Card key={req._id} className="hover:border-slate-500 transition-all">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="w-11 h-11 bg-emerald-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText size={20} className="text-emerald-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-medium text-slate-200 break-words">{doc.title}</h3>
                      <StatusBadge status={doc.status} />
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap mb-3">
                      <span className="flex items-center gap-1.5">
                        <Avatar name={doc.authorId?.name || '?'} size={4} />
                        Requested by {doc.authorId?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle size={11} className="text-emerald-500" />
                        Signed {req.signedAt && format(new Date(req.signedAt), 'MMM d, yyyy HH:mm')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Fingerprint size={11} /> {req.authMethod === 'biometric' ? 'Biometric' : 'Password'}
                      </span>
                    </div>

                    <div className="mb-3">
                      <HashDisplay hash={req.signatureHash} label="Your signature hash" short />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Btn variant="outline" size="sm" onClick={() => navigate(`/doc/${doc._id}`)}>
                        <Eye size={13} /> View
                      </Btn>
                      <Btn variant="outline" size="sm"
                        loading={downloadingId === doc._id}
                        onClick={() => download(doc)}>
                        <Download size={13} /> Download signed PDF
                      </Btn>
                      <Btn variant="outline" size="sm" onClick={() => navigate(`/verify/${doc._id}`)}>
                        <ShieldCheck size={13} /> Verification page
                      </Btn>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
