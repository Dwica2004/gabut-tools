                                        <span>
                                            {['audio-extractor', 'video-compressor'].includes(activeTool.id) ? 'Click to Upload Video' :
                                                activeTool.id === 'bulk-processor' ? 'Upload ZIP File (Images)' :
                                                    activeTool.id === 'meme-generator' ? 'Upload Meme Template / Image' :
                                                        activeTool.id === 'watermark-tool' ? 'Upload Base Image' :
                                                            activeTool.id === 'caption-generator' ? 'Upload Image (Optional)' :
                                                                'Click or Drag to Upload Image'}
                                        </span>
                                        <input
                                            type="file"
                                            accept={
                                                ['audio-extractor', 'video-compressor'].includes(activeTool.id) ? 'video/*' :
                                                    activeTool.id === 'bulk-processor' ? '.zip,application/zip,application/x-zip-compressed' :
                                                        'image/*'
                                            }
                                            onChange={handleFileUpload}
                                            hidden
                                        />
