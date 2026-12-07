import { useState, useEffect, useRef, useContext } from "react";
import { AuthContext } from "../App";
import { RingLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { db } from "../firebase";
import { addDoc, collection, doc, serverTimestamp } from "@firebase/firestore";
import { useMediaQuery } from "react-responsive";
import "../assets/css/home.css";
import Typed from "typed.js";
import { PortfolioForm } from "../components/home/PortfolioForm";
import { buildPortfolio, DataResult } from "../GlobalFunctions";

export interface FormData {
    balance: number;
    start: string;
    finish: string;
    allocation: { symbol: string; weight: number }[];
}

export default function Home() {
    const [formcomplete, setFormComplete] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(true);
    const [formdata, setFormData] = useState<FormData | null>(null);
    const [filteredRange, setFilteredRange] = useState<{ [key: string]: DataResult } | null>(null);
    const isLaptop = useMediaQuery({ query: `(min-width: 728px)` });
    const isMobile = useMediaQuery({ query: `(max-width: 654px)` });
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const el = useRef(null);
    const typed = useRef<Typed | null>(null);

    useEffect(() => {
        if (!el.current) return;
        if (!isMobile) {
            const options = {
                strings: ["NCP's Portfolio Calculator"],
                typeSpeed: 45,
                backSpeed: 45,
                loop: true,
            };

            typed.current = new Typed(el.current, options);

            return () => {
                typed.current?.destroy();
            };
        }
    }, []);

    useEffect(() => {
        (async () => {
            // if not an empty object, set formcomplete to true
            if (formdata && user) {
                const userUid = user.uid;
                const parentDocRef = doc(db, "data", userUid);
                const questCollectionRef = collection(parentDocRef, "searches");
                await addDoc(questCollectionRef, {
                    ...formdata,
                    timestamp: serverTimestamp(),
                });
                setFormComplete(true);
            }
        })();
    }, [formdata, user]);

    useEffect(() => {
        (async () => {
            if (formcomplete && formdata) {
                try {
                    const { balance, start, finish, allocation } = formdata;
                    setFilteredRange(await buildPortfolio(balance, start, finish, allocation));
                } catch (error) {
                    toast.error((error as Error).message, {
                        position: toast.POSITION.TOP_CENTER,
                        theme: "colored",
                    });
                    setFormData(null);
                    setFormComplete(null);
                }
            }
        })();
    }, [formcomplete]);

    useEffect(() => {
        if (filteredRange) {
            setLoading(false);
            navigate("/results", { state: { filteredRange } });
        }
    }, [filteredRange]);

    return (
        <div id="homeouterdiv" className="px-4">
            <div id="buttondiv" className={isLaptop ? "toprightbuttons" : "flex flex-row justify-between items-center"}>
                <button id="pastsearchesbutton" className="buttons" onClick={() => navigate("/pastsearches")}>
                    Past Searches
                </button>

                <button id="signoutbutton" className="buttons" onClick={() => logout()}>
                    Sign Out
                </button>
            </div>
            {isMobile ? <p>NCP's Portfolio Calculator</p> : <span id="typedvote" className="" ref={el} />}
            {formcomplete ? (
                <div
                    id="questouterdiv"
                    className="absolute flex flex-col items-center justify-center top-1/2 left-1/2 -translate-x-1/2  -translate-y-1/2"
                >
                    {loading && <RingLoader color="#FFA500" loading={true} size={150} />}
                </div>
            ) : (
                <PortfolioForm setFormData={setFormData} />
            )}
        </div>
    );
}
