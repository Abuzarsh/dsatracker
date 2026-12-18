#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    int n = a.size();
    reverse(a.begin(), a.end());
    for (int end = n - 1; end > 0; --end)
        for (int i = 0; i < end; ++i)
            if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
    for (int x : a) cout << x << " ";
    return 0;
}
