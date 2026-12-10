#!/usr/bin/env ruby
#
# Front matter compatibility helpers for posts (including those synced from Zenn).
#
# 1. Chirpy v7 renamed `img_path` to `media_subpath`. Keep accepting the old key
#    so that posts written with the v6 front matter still resolve their images.
# 2. Chirpy only loads Mermaid when `mermaid: true` is set in the front matter.
#    Enable it automatically for posts that contain a ```mermaid code block.

Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |post|
    if post.data['img_path'] && !post.data['media_subpath']
      post.data['media_subpath'] = post.data['img_path']
    end

    if !post.data.key?('mermaid') && post.content.to_s.match?(/^\s*```+\s*mermaid\b/)
      post.data['mermaid'] = true
    end
  end
end
