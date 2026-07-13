import { ArrowUpRight } from "lucide-react";
import CityTime from "../CityTime";

export default function FooterCopyright() {
    return (
        <div className="mt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-app-3">
            <div>
                © {new Date().getFullYear()} Viewly Africa · A Yosh Digitals
                venture · Lagos, Nigeria
            </div>
            <CityTime />
            <a
                href="#"
                className="inline-flex items-center gap-1.5 text-app-2 hover:text-accent-app transition-colors"
            >
                Built with Naira in mind
                <ArrowUpRight className="h-3 w-3" />
            </a>
        </div>
    );
}
