import React, {lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import './tailwind.css';
import './storefront.css';
import App from './App.jsx';
const Admin=lazy(()=>import('./Admin.jsx'));
import {SiteProvider} from './site.jsx';
createRoot(document.getElementById('root')).render(<SiteProvider>{location.pathname.replace(/\/$/,'')==='/admin'?<Suspense fallback={<p className="p-10">กำลังโหลด…</p>}><Admin/></Suspense>:<App/>}</SiteProvider>);
