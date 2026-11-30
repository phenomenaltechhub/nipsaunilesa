import ReviewedTour from "../components/reviewed-tour";
import Header from '../components/site-header';import Footer from '../components/site-footer';import EditorialBody from '../components/editorial-body';import {createPageMetadata} from '../seo';
import {reviewed} from '../reviewed-records';
const tour=reviewed('Website Tour')[0];
export const metadata=createPageMetadata({title:'Website Tour',description:tour?.content.seoDescription || 'An introduction to the NIPSA UNILESA website. An accessible, verified website tour is being prepared.',path:'/website-tour'});
export default function WebsiteTour(){return <div className="nipsa-site page-shell"><Header currentPath="/website-tour"/><main className="page-main container"><ReviewedTour><EditorialBody path="/website-tour"><section className="editorial-section"><p className="eyebrow">WEBSITE GUIDE</p><h1>Website Tour</h1><p>Coming Soon. A verified guide to this website and accessible tour media are being prepared.</p><p>You can already explore the website using its navigation. Campus Navigator is a separate campus directory.</p></section></EditorialBody></ReviewedTour></main><Footer currentPath="/website-tour"/></div>}
