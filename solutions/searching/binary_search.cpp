#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    int n = a.size();
    // Input must be sorted.
    int target = 5, left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] == target) { cout << mid; return 0; }
        if (a[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    cout << -1;
    return 0;
}
