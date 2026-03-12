import shutil
import os

path = r'c:\Users\user\Documents\appreciate-your-lover-app\app\love\[orgSlug]'
if os.path.exists(path):
    print(f"Deleting {path}")
    shutil.rmtree(path)
    print("Done")
else:
    print(f"{path} does not exist")
