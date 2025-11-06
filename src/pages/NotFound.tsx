
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-water-50 to-water-100 p-4">
      <motion.div 
        className="text-center max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="mx-auto text-water-600 mb-6"
          animate={{ 
            y: [0, -15, 0],
            scale: [1, 1.1, 1] 
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            repeatType: "loop" 
          }}
        >
          <Droplet size={70} />
        </motion.div>
        
        <h1 className="text-6xl font-bold text-water-800 mb-4">404</h1>
        <p className="text-xl text-water-600 mb-6">
          The page you're looking for seems to have evaporated
        </p>
        
        <Button asChild className="bg-water-600 hover:bg-water-700">
          <Link to="/">Return to Dashboard</Link>
        </Button>
      </motion.div>
    </div>
  );
};

export default NotFound;
