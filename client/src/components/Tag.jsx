import React from 'react';
import { useTags } from '../lib/context/TagContext';
import { motion } from 'framer-motion';

export default function Tag({ tag, className = "" }) {
    const { getTag } = useTags();
    const liveTag = getTag(tag.id) || tag;

    return (
        <motion.span
            whileHover={{ scale: 1.1, filter: 'brightness(1.2)' }}
            className="px-1.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-tight text-white shadow-sm cursor-default"
            style={{
                backgroundColor: `${tag.color}cc`,
                border: `1px solid ${tag.color}`,
                boxShadow: `0 2px 8px -2px ${tag.color}66`,
                textShadow: '0 1px 2px rgba(0,0,0,0.2)'
            }}
        >
            {tag.name}
        </motion.span>
    );
}
