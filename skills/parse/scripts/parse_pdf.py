import argparse
from docling.document_converter import DocumentConverter

def parse_args():
    parser = argparse.ArgumentParser(description="Convert a document to Markdown.")
    parser.add_argument("source", help="Local path or URL of the document to convert.")
    return parser.parse_args()

if __name__ == "__main__":
    parser = parse_args()
    converter = DocumentConverter()
    result = converter.convert(parser.source)
    print(result.document.export_to_markdown()) 
