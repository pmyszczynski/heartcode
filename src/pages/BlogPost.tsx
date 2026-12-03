import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Footer } from "@/components/Footer";
import { motion, useScroll, useSpring } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BlogPostContent } from "@/types/blog";

// Add types for ReactMarkdown components props
type MarkdownComponentProps = {
  node?: any;
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
  [key: string]: any;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: posts, isPending: loading, isError } = useQuery({
    queryKey: ["blog-posts"],
    retry: 1,
    queryFn: async ({ signal }): Promise<BlogPostContent[]> => {
      const response = await fetch("/api/blog-posts.json", { signal });
      if (!response.ok) throw new Error("Unable to load blog posts");
      return response.json();
    },
  });
  const post = posts?.find((entry) => entry.slug === slug && typeof entry.content === "string" && entry.content.trim());

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const generateArticleSchema = (post: BlogPostContent) => {
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "datePublished": post.date,
      "dateModified": post.date,
      "author": {
        "@type": "Person",
        "name": post.author
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://heartcode.io/blog/${post.slug}`
      },
      "publisher": {
        "@type": "Organization",
        "name": "Heartcode",
        "logo": {
          "@type": "ImageObject",
          "url": "https://heartcode.io/og-image.png",
          "width": 1200,
          "height": 630
        }
      },
      "image": [
        `https://heartcode.io${post.coverImage}`
      ],
      "url": `https://heartcode.io/blog/${post.slug}`,
      "keywords": post.slug.split('-'),
      "articleBody": post.content.replace(/[#*`]/g, '')
    };

    return articleSchema;
  };

  if (loading) {
    return (
      <main className="relative min-h-screen" role="main">
        <SEO 
          title="Loading Blog Post | Heartcode"
          description="Loading blog content"
        />
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-50"
          style={{ scaleX }}
          role="progressbar"
          aria-label="Page scroll progress"
        />
        <div className="container mx-auto px-4 py-24">
          <div className="max-w-4xl mx-auto animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-300 rounded mb-8"></div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-5/6"></div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (!post) {
    return (
      <main className="relative min-h-screen" role="main">
        <SEO 
          title={isError ? "Error | Heartcode Blog" : "Article not found | Heartcode Blog"}
          description={isError ? "Error loading blog content" : "This article could not be found."}
        />
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-50"
          style={{ scaleX }}
          role="progressbar"
          aria-label="Page scroll progress"
        />
        <div className="container mx-auto px-4 py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-4">{isError ? "Oops! Something went wrong" : "Article not found"}</h1>
            <p className="text-lg mb-8">{isError ? "Failed to load the blog post. Please try again later." : "We couldn't find the blog post you're looking for."}</p>
            <Link 
              to="/blog" 
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-primary/90"
            >
              Back to Blog
            </Link>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen" role="main">
      <SEO 
        title={`${post?.title || 'Blog Post'} | Heartcode Blog`}
        description={post?.excerpt || ''}
        image={post?.coverImage || ''}
        schema={post ? generateArticleSchema(post) : undefined}
        type="article"
      />
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-50"
        style={{ scaleX }}
        role="progressbar"
        aria-label="Page scroll progress"
      />
      
      {/* Blog Post Header */}
      <div className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Link to="/blog" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6">
              ← Back to all posts
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{post?.title || 'Loading...'}</h1>
            <div className="flex items-center text-muted-foreground">
              {post?.date && (
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </time>
              )}
              {post?.author && (
                <>
                  <span className="mx-2">•</span>
                  <span>{post.author}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Featured Image */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-[16/9] rounded-lg overflow-hidden mb-8">
            <img 
              src={post?.coverImage || '/placeholder.svg'} 
              alt={`Cover image for article: ${post?.title || 'Blog post'}`} 
              className="w-full h-full object-cover"
              width="800"
              height="450"
              loading="eager"
            />
          </div>
        </div>
      </div>
      
      {/* Blog Content */}
      <div className="container mx-auto px-4 pb-16">
        <motion.article 
          className="max-w-4xl mx-auto prose prose-lg lg:prose-xl dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-primary prose-code:text-primary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {post?.content && (
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({node, ...props}: MarkdownComponentProps) => <h1 className="mt-2 mb-6 text-3xl font-bold" {...props} />,
                h2: ({node, ...props}: MarkdownComponentProps) => <h2 className="mt-10 mb-4 text-2xl font-bold" {...props} />,
                h3: ({node, ...props}: MarkdownComponentProps) => <h3 className="mt-8 mb-3 text-xl font-bold" {...props} />,
                h4: ({node, ...props}: MarkdownComponentProps) => <h4 className="mt-6 mb-2 text-lg font-bold" {...props} />,
                ul: ({node, ...props}: MarkdownComponentProps) => <ul className="my-6 ml-6 list-disc" {...props} />,
                ol: ({node, ...props}: MarkdownComponentProps) => <ol className="my-6 ml-6 list-decimal" {...props} />,
                li: ({node, ...props}: MarkdownComponentProps) => <li className="mt-2" {...props} />,
                p: ({node, ...props}: MarkdownComponentProps) => <p className="leading-7 mb-6" {...props} />,
                a: ({node, ...props}: MarkdownComponentProps) => <a className="font-medium underline underline-offset-4" {...props} />,
                blockquote: ({node, ...props}: MarkdownComponentProps) => <blockquote className="mt-6 border-l-2 pl-6 italic" {...props} />,
                code: ({node, inline, ...props}: MarkdownComponentProps) => 
                  inline ? (
                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm" {...props} />
                  ) : (
                    <code className="block bg-muted p-4 rounded-md font-mono text-sm overflow-x-auto" {...props} />
                  )
              }}
            >
              {post.content}
            </ReactMarkdown>
          )}
        </motion.article>
      </div>
      
      <Footer />
    </main>
  );
};

export default BlogPost;
